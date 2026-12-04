"""
api1.py — Backend Gaion (Marketplace de Terrenos e Loteamentos)
==============================================================
Escopo: Semanas 1 e 2 (Entregas do Cauã - Back-end Lead)
Stack : Python (Flask + SQLAlchemy), PostgreSQL, JWT, Argon2id

SEMANA 1 (Fundação e Autenticação Segura):
  - Hashing seguro de senhas com Argon2id (RFC 9106)
  - Autenticação e emissão de tokens JWT Bearer
  - Proteção de rotas via decorators (@requer_autenticacao, @requer_vendedor)
  - Validação estrita de dados (CPF com dígitos verificadores e senha forte)

SEMANA 2 (Cadastro de Terrenos e Upload Seguro):
  - POST /api/terrenos com upload rígido (máx 5MB por foto, apenas jpg/jpeg/png/webp)
  - Nomes únicos com uuid4 para fotos (sem manter nomes originais de clientes)
  - Rota GET /api/terrenos/meus-anuncios (apenas terrenos do vendedor logado)
"""

import os
import re
import uuid
import time
from datetime import datetime
from functools import wraps

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# ──────────────────────────────────────────────────────────────────────────────
# SEMANA 1 (Cauã): Segurança, Argon2id e JWT
# ──────────────────────────────────────────────────────────────────────────────
try:
    from argon2 import PasswordHasher
    from argon2.exceptions import InvalidHashError, VerificationError
    import jwt as pyjwt

    _hasher = PasswordHasher()
    _DUMMY_HASH = _hasher.hash("dummy-hash-anti-timing-attack")
    _ARGON2_DISPONIVEL = True
except ImportError:
    _ARGON2_DISPONIVEL = False
    print("[AVISO] Para o padrão seguro da Semana 1, instale: pip install argon2-cffi PyJWT")
    from werkzeug.security import check_password_hash, generate_password_hash

from flask import Flask, request, jsonify, g, send_from_directory, render_template
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import UniqueConstraint, Index, text


app = Flask(
    __name__,
    template_folder="Gaion/Conta/cadastro",
    static_folder="Gaion/Conta/cadastro",
    static_url_path="/",
)

app.config["JSON_SORT_KEYS"] = False

# ── Configuração do Banco de Dados (Exclusivo PostgreSQL) ─────────────────────
DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    user = os.environ.get("DB_USER", "postgres")
    password = os.environ.get("DB_PASSWORD", "postgres")
    host = os.environ.get("DB_HOST", "localhost")
    port = os.environ.get("DB_PORT", "5432")
    dbname = os.environ.get("DB_NAME", "gaion")
    DATABASE_URL = f"postgresql+psycopg2://{user}:{password}@{host}:{port}/{dbname}"

# Heroku/Render compatibilidade: converte postgres:// para postgresql+psycopg2://
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg2://", 1)
elif DATABASE_URL.startswith("postgresql://") and "+psycopg2" not in DATABASE_URL:
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)

app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URL
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
    "pool_size": int(os.environ.get("DB_POOL_SIZE", 5)),
    "max_overflow": int(os.environ.get("DB_MAX_OVERFLOW", 10)),
    "pool_pre_ping": True,
    "pool_recycle": 1800,
    "pool_timeout": 10,
    "connect_args": {
        "options": "-c statement_timeout=10000 -c idle_in_transaction_session_timeout=15000"
    },
}

# ── SEMANA 2 (Cauã): Upload Seguro de Imagens ────────────────────────────────
UPLOAD_FOLDER = os.path.join(app.root_path, "Gaion", "imagens", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # Limite de 5MB por foto
EXTENSOES_PERMITIDAS = {"jpg", "jpeg", "png", "webp"}

# ── SEMANA 1 (Cauã): Chave JWT ───────────────────────────────────────────────
JWT_SECRET = os.environ.get("GAION_JWT_SECRET", "troque-por-uma-chave-secreta-forte-com-32-chars")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_SECONDS = int(os.environ.get("JWT_EXPIRE_SECONDS", 3600))  # 1 hora

db = SQLAlchemy(app)


# ══════════════════════════════════════════════════════════════════════════════
# CORS e Cabeçalhos de Segurança
# ══════════════════════════════════════════════════════════════════════════════

@app.after_request
def aplicar_seguranca_headers(response):
    response.headers["Access-Control-Allow-Origin"] = os.environ.get("CORS_ORIGIN", "*")
    response.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET,PUT,POST,DELETE,OPTIONS"
    # Cabeçalhos HTTP recomendados para blindagem básica
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"
    return response


# ══════════════════════════════════════════════════════════════════════════════
# MODELOS (Semanas 1 e 2)
# ══════════════════════════════════════════════════════════════════════════════

class Cliente(db.Model):
    """Modelo de Usuário (Comprador ou Vendedor/Corretor)."""
    __tablename__ = "clientes"
    __table_args__ = (
        UniqueConstraint("email", name="uq_clientes_email"),
        UniqueConstraint("cpf", name="uq_clientes_cpf"),
        Index("ix_clientes_email", "email"),
    )

    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(254), nullable=False)
    cpf = db.Column(db.String(11), unique=True, nullable=True)
    nascimento = db.Column(db.Date, nullable=False)
    senha_hash = db.Column(db.String(255), nullable=True)
    is_vendedor = db.Column(db.Boolean, default=False, nullable=False)
    id_empresa = db.Column(db.String(50), nullable=True)
    telefone = db.Column(db.String(30), nullable=True)
    endereco = db.Column(db.String(255), nullable=True)
    cidade = db.Column(db.String(100), nullable=True)
    estado = db.Column(db.String(2), nullable=True)
    foto = db.Column(db.String(255), nullable=True)
    criado_em = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    # Semana 1: Hashing seguro
    def definir_senha(self, senha: str) -> None:
        if _ARGON2_DISPONIVEL:
            self.senha_hash = _hasher.hash(senha)
        else:
            self.senha_hash = generate_password_hash(senha)

    def verificar_senha(self, senha: str) -> bool:
        if not self.senha_hash:
            return False
        if _ARGON2_DISPONIVEL:
            try:
                return _hasher.verify(self.senha_hash, senha)
            except (VerificationError, InvalidHashError):
                return False
        return check_password_hash(self.senha_hash, senha)

    def definir(self, s): self.definir_senha(s)
    def verificar(self, s): return self.verificar_senha(s)


class Terreno(db.Model):
    """Modelo de Anúncio de Terreno (Semana 2)."""
    __tablename__ = "terrenos"
    __table_args__ = (
        Index("ix_terrenos_id_usuario", "id_usuario"),
        Index("ix_terrenos_cidade", "cidade"),
    )

    id = db.Column(db.Integer, primary_key=True)
    id_usuario = db.Column(db.Integer, db.ForeignKey("clientes.id"), nullable=True)
    titulo = db.Column(db.String(200), nullable=True)
    preco = db.Column(db.String(50), nullable=True)
    tipo = db.Column(db.String(50), nullable=True)
    endereco = db.Column(db.String(255), nullable=True)
    bairro = db.Column(db.String(100), nullable=True)
    cidade = db.Column(db.String(100), nullable=True)
    referencia = db.Column(db.String(255), nullable=True)
    frente = db.Column(db.String(50), nullable=True)
    fundo = db.Column(db.String(50), nullable=True)
    area = db.Column(db.String(50), nullable=True)
    topografia = db.Column(db.String(50), nullable=True)
    testada = db.Column(db.String(50), nullable=True)
    observacoes = db.Column(db.Text, nullable=True)
    infraestrutura = db.Column(db.Text, nullable=True)  # Itens de infraestrutura separados por vírgula
    vendedor = db.Column(db.String(100), nullable=True)
    contato = db.Column(db.String(50), nullable=True)
    imagens = db.Column(db.Text, nullable=True)  # Lista de arquivos uuid4 separados por vírgula
    criado_em = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)


# ══════════════════════════════════════════════════════════════════════════════
# SEMANA 1 (Cauã): Gestão de JWT e Proteção de Rotas
# ══════════════════════════════════════════════════════════════════════════════

def _gerar_jwt(id_usuario: int, is_vendedor: bool) -> str:
    if not _ARGON2_DISPONIVEL:
        return ""
    agora = int(time.time())
    payload = {
        "sub": str(id_usuario),
        "is_vendedor": is_vendedor,
        "iat": agora,
        "exp": agora + JWT_EXPIRE_SECONDS,
        "iss": "gaion-api",
        "jti": uuid.uuid4().hex,
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def _validar_jwt(token: str) -> dict | None:
    if not _ARGON2_DISPONIVEL:
        return None
    try:
        return pyjwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["exp", "iat", "sub", "iss"]},
        )
    except pyjwt.PyJWTError:
        return None


def requer_autenticacao(f):
    """Decorator de rota protegida via Bearer Token (Semana 1)."""
    @wraps(f)
    def decorated(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify({"sucesso": False, "mensagem": "Token de autenticação não fornecido."}), 401
        
        token = header[7:]
        payload = _validar_jwt(token)
        if not payload:
            return jsonify({"sucesso": False, "mensagem": "Token inválido ou expirado."}), 401
            
        usuario = db.session.get(Cliente, int(payload["sub"]))
        if not usuario:
            return jsonify({"sucesso": False, "mensagem": "Usuário não encontrado."}), 401

        g.usuario_atual = usuario
        return f(*args, **kwargs)
    return decorated


def requer_vendedor(f):
    """Decorator que exige que o usuário logado seja vendedor (Semana 1)."""
    @wraps(f)
    @requer_autenticacao
    def decorated(*args, **kwargs):
        if not g.usuario_atual.is_vendedor:
            return jsonify({"sucesso": False, "mensagem": "Acesso restrito a vendedores/corretores."}), 403
        return f(*args, **kwargs)
    return decorated


# ══════════════════════════════════════════════════════════════════════════════
# SEMANA 1 & 2: Validações (CPF, Senha, Imagens)
# ══════════════════════════════════════════════════════════════════════════════

def _normalizar_cpf(v: str) -> str:
    return re.sub(r"[.\-\s]", "", v)


def _cpf_valido(cpf: str) -> bool:
    if len(cpf) != 11 or not cpf.isdigit() or cpf == cpf[0] * 11:
        return False
    for i in (9, 10):
        total = sum(int(cpf[n]) * (i + 1 - n) for n in range(i))
        if (total * 10 % 11) % 10 != int(cpf[i]):
            return False
    return True


def _senha_forte(senha: str) -> bool:
    if len(senha) < 8:
        return False
    return all(re.search(c, senha) for c in (r"[a-z]", r"[A-Z]", r"\d", r"[^\w\s]"))


def _extensao_permitida(filename: str) -> bool:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    return ext in EXTENSOES_PERMITIDAS


def _salvar_fotos_seguras(arquivos) -> list[str]:
    """Salva imagens validando tamanho e formato, gerando nomes uuid4 únicos (Semana 2)."""
    nomes_salvos = []
    for foto in arquivos:
        if not foto or not foto.filename:
            continue
        if not _extensao_permitida(foto.filename):
            continue
        # Validação de tamanho (máx 5MB)
        foto.seek(0, 2)
        tam = foto.tell()
        foto.seek(0)
        if tam > MAX_UPLOAD_BYTES:
            continue

        ext = foto.filename.rsplit(".", 1)[-1].lower()
        nome_unico = f"terreno_{uuid.uuid4().hex}.{ext}"
        foto.save(os.path.join(app.config["UPLOAD_FOLDER"], nome_unico))
        nomes_salvos.append(nome_unico)
    return nomes_salvos


# ══════════════════════════════════════════════════════════════════════════════
# ROTAS VISUAIS / PÁGINAS E ARQUIVOS ESTÁTICOS
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/", methods=["GET"])
@app.route("/cadastro", methods=["GET"])
@app.route("/cadastrar-se", methods=["GET"])
@app.route("/cadastro/cadastro.html", methods=["GET"])
def pagina_cadastro():
    return send_from_directory(os.path.join(app.root_path, "Gaion", "Conta", "cadastro"), "cadastro.html")


@app.route("/login", methods=["GET"])
@app.route("/login/login.html", methods=["GET"])
def pagina_login():
    return send_from_directory(os.path.join(app.root_path, "Gaion", "Conta", "login"), "login.html")


@app.route("/login/<path:filename>", methods=["GET"])
def arquivos_login(filename: str):
    return send_from_directory(os.path.join(app.root_path, "Gaion", "Conta", "login"), filename)


@app.route("/Conta/<path:filename>", methods=["GET"])
def arquivos_conta(filename: str):
    return send_from_directory(os.path.join(app.root_path, "Gaion", "Conta"), filename)


@app.route("/in/<path:filename>", methods=["GET"])
def arquivos_in(filename: str):
    return send_from_directory(os.path.join(app.root_path, "Gaion", "in"), filename)


@app.route("/painel", methods=["GET"])
@app.route("/painel/painel.html", methods=["GET"])
def pagina_painel():
    return send_from_directory(os.path.join(app.root_path, "Gaion", "in", "Painel"), "painel.html")


@app.route("/iniciar", methods=["GET"])
def pagina_iniciar():
    return send_from_directory(os.path.join(app.root_path, "Gaion", "in"), "iniciar.html")


# ══════════════════════════════════════════════════════════════════════════════
# ROTAS DA SEMANA 1: Autenticação e Usuário
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/cadastro", methods=["POST", "OPTIONS"])
def api_cadastro():
    if request.method == "OPTIONS":
        return jsonify({}), 200

    dados = request.get_json(silent=True) or request.form

    nome = (dados.get("nome") or "").strip()
    email = (dados.get("email") or "").strip().lower()
    senha = dados.get("senha") or ""
    cpf_raw = dados.get("cpf") or ""
    id_empresa = (dados.get("id") or "").strip()

    if not nome or len(nome) < 3:
        return jsonify({"sucesso": False, "mensagem": "Nome deve ter ao menos 3 caracteres."}), 400
    if not email or "@" not in email:
        return jsonify({"sucesso": False, "mensagem": "E-mail inválido."}), 400
    if not _senha_forte(senha):
        return jsonify({"sucesso": False, "mensagem": "Senha fraca. Use no mínimo 8 caracteres com maiúscula, minúscula, número e símbolo."}), 400

    cpf = _normalizar_cpf(cpf_raw) if cpf_raw else None
    if cpf and not _cpf_valido(cpf):
        return jsonify({"sucesso": False, "mensagem": "CPF inválido."}), 400

    is_vendedor_explicit = dados.get("is_vendedor")
    if is_vendedor_explicit is not None:
        is_vendedor = bool(is_vendedor_explicit)
    else:
        is_vendedor = bool(cpf or id_empresa)

    dia, mes, ano = dados.get("dia"), dados.get("mes"), dados.get("ano")
    if not (dia and mes and ano):
        return jsonify({"sucesso": False, "mensagem": "Data de nascimento obrigatória."}), 400
    try:
        data_nasc = datetime.strptime(f"{ano}-{mes}-{dia}", "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"sucesso": False, "mensagem": "Data de nascimento inválida."}), 400

    try:
        novo = Cliente(
            nome=nome,
            email=email,
            cpf=cpf,
            nascimento=data_nasc,
            is_vendedor=is_vendedor,
            id_empresa=id_empresa or None,
        )
        novo.definir_senha(senha)
        db.session.add(novo)
        db.session.commit()
        # Gera token já no cadastro para login automático
        token_cadastro = _gerar_jwt(novo.id, bool(novo.is_vendedor))
        return jsonify({
            "sucesso": True,
            "mensagem": "Cadastro realizado com sucesso!",
            "token": token_cadastro,
            "access_token": token_cadastro,
            "usuario": {
                "id": novo.id,
                "nome": novo.nome,
                "email": novo.email,
                "is_vendedor": bool(novo.is_vendedor),
                "telefone": novo.telefone or "",
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        if "unique" in str(e).lower() or "uq_clientes" in str(e).lower():
            return jsonify({"sucesso": False, "mensagem": "Já existe um cadastro com estes dados (e-mail ou CPF)."}), 409
        return jsonify({"sucesso": False, "mensagem": "Erro interno ao cadastrar."}), 500


@app.route("/api/login", methods=["POST", "OPTIONS"])
def login():
    if request.method == "OPTIONS":
        return jsonify({}), 200

    dados = request.get_json(silent=True) or request.form
    email = (dados.get("email") or "").strip().lower()
    senha = dados.get("senha") or ""

    if not email or not senha:
        return jsonify({"sucesso": False, "mensagem": "E-mail e senha são obrigatórios."}), 400

    usuario = db.session.query(Cliente).filter_by(email=email).first()

    # Equalização de tempo se usuário não existir (anti-enumeração)
    if not usuario:
        if _ARGON2_DISPONIVEL:
            try: _hasher.verify(_DUMMY_HASH, senha)
            except Exception: pass
        return jsonify({"sucesso": False, "mensagem": "E-mail ou senha incorretos."}), 401

    if not usuario.verificar_senha(senha):
        return jsonify({"sucesso": False, "mensagem": "E-mail ou senha incorretos."}), 401

    # Verificação opcional de CPF para login de vendedor
    cpf_raw = dados.get("cpf") or ""
    if cpf_raw and usuario.cpf and usuario.cpf != _normalizar_cpf(cpf_raw):
        return jsonify({"sucesso": False, "mensagem": "CPF não confere com este usuário."}), 401

    token = _gerar_jwt(usuario.id, usuario.is_vendedor)

    return jsonify({
        "sucesso": True,
        "mensagem": "Login efetuado com sucesso!",
        "access_token": token,
        "token": token,
        "token_type": "bearer",
        "expires_in": JWT_EXPIRE_SECONDS,
        "usuario": {
            "id": usuario.id,
            "nome": usuario.nome,
            "email": usuario.email,
            "is_vendedor": bool(usuario.is_vendedor),
            "telefone": usuario.telefone or "",
        }
    }), 200


def _serializar_usuario(u: Cliente) -> dict:
    return {
        "id": u.id,
        "nome": u.nome,
        "email": u.email,
        "cpf": u.cpf or "",
        "is_vendedor": bool(u.is_vendedor),
        "telefone": u.telefone or "",
        "cidade": u.cidade or "",
        "estado": u.estado or "",
        "endereco": u.endereco or "",
        "nascimento": u.nascimento.strftime("%d/%m/%Y") if u.nascimento else "",
        "nascimento_iso": u.nascimento.strftime("%Y-%m-%d") if u.nascimento else "",
        "foto": u.foto or "",
    }


@app.route("/api/usuario/me", methods=["GET"])
@requer_autenticacao
def get_usuario_me():
    """Retorna dados do usuário autenticado pelo JWT."""
    return jsonify(_serializar_usuario(g.usuario_atual)), 200


@app.route("/api/usuario/<int:usuario_id>", methods=["GET"])
def get_usuario_por_id(usuario_id: int):
    """Retorna dados do usuário pelo ID (usado na sincronização do perfil)."""
    u = db.session.get(Cliente, usuario_id)
    if not u:
        return jsonify({"sucesso": False, "mensagem": "Usuário não encontrado."}), 404
    return jsonify(_serializar_usuario(u)), 200


@app.route("/api/usuario/<int:usuario_id>/terrenos/count", methods=["GET"])
def contar_terrenos_usuario(usuario_id: int):
    """Retorna a quantidade de anúncios cadastrados pelo usuário."""
    count = db.session.query(Terreno).filter_by(id_usuario=usuario_id).count()
    return jsonify({"count": count}), 200


@app.route("/api/usuario/<int:usuario_id>", methods=["PUT", "POST", "OPTIONS"])
@app.route("/api/usuario/me", methods=["PUT", "POST", "OPTIONS"])
def atualizar_usuario(usuario_id: int = None):
    """Atualiza dados cadastrais e foto de perfil no PostgreSQL."""
    if request.method == "OPTIONS":
        return jsonify({}), 200

    usuario = None
    if usuario_id:
        usuario = db.session.get(Cliente, usuario_id)

    if not usuario:
        header = request.headers.get("Authorization", "")
        if header.startswith("Bearer "):
            payload = _validar_jwt(header[7:])
            if payload and "sub" in payload:
                usuario = db.session.get(Cliente, int(payload["sub"]))

    if not usuario:
        return jsonify({"sucesso": False, "mensagem": "Usuário não encontrado."}), 404

    dados = request.form if request.form else (request.get_json(silent=True) or {})

    if "nome" in dados and dados["nome"].strip():
        usuario.nome = dados["nome"].strip()
    if "telefone" in dados:
        usuario.telefone = dados["telefone"].strip()
    if "endereco" in dados:
        usuario.endereco = dados["endereco"].strip()
    if "cidade" in dados:
        usuario.cidade = dados["cidade"].strip()
    if "estado" in dados:
        usuario.estado = dados["estado"].strip()
    if "nascimento" in dados and dados["nascimento"].strip():
        val = dados["nascimento"].strip()
        try:
            if "/" in val:
                d, m, a = val.split("/")
                usuario.nascimento = datetime(int(a), int(m), int(d)).date()
            elif "-" in val:
                partes = val.split("-")
                if len(partes) == 3:
                    usuario.nascimento = datetime(int(partes[0]), int(partes[1]), int(partes[2])).date()
        except Exception:
            pass

    # Upload ou remoção de foto de perfil
    remover_foto = dados.get("remover_foto") in ["true", True, "1"]
    if remover_foto:
        usuario.foto = None
    elif "foto" in request.files:
        arquivo_foto = request.files["foto"]
        if arquivo_foto and arquivo_foto.filename and _extensao_permitida(arquivo_foto.filename):
            arquivo_foto.seek(0, 2)
            tam = arquivo_foto.tell()
            arquivo_foto.seek(0)
            if tam <= MAX_UPLOAD_BYTES:
                ext = arquivo_foto.filename.rsplit(".", 1)[-1].lower()
                nome_unico = f"perfil_{uuid.uuid4().hex}.{ext}"
                caminho_salvar = os.path.join(app.config["UPLOAD_FOLDER"], nome_unico)
                arquivo_foto.save(caminho_salvar)
                usuario.foto = f"/Gaion/imagens/uploads/{nome_unico}"

    try:
        db.session.commit()
        return jsonify({
            "sucesso": True,
            "mensagem": "Perfil atualizado com sucesso!",
            "usuario": _serializar_usuario(usuario)
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"sucesso": False, "mensagem": f"Erro interno ao salvar perfil: {str(e)}"}), 500


# ══════════════════════════════════════════════════════════════════════════════
# ROTAS DA SEMANA 2: Terrenos e Upload Seguro
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/terrenos", methods=["POST", "OPTIONS"])
@requer_vendedor
def cadastrar_terreno():
    """Cadastro de terreno com imagens seguras (Semana 2). Exige vendedor logado."""
    if request.method == "OPTIONS":
        return jsonify({}), 200

    if not request.form and not request.files:
        return jsonify({"sucesso": False, "mensagem": "Nenhum dado enviado."}), 400

    # Upload e validação estrita de imagens
    fotos_salvas = _salvar_fotos_seguras(request.files.getlist("images"))

    try:
        t = Terreno(
            id_usuario=g.usuario_atual.id,
            titulo=(request.form.get("titulo") or "").strip() or None,
            preco=request.form.get("price") or request.form.get("preco"),
            tipo=request.form.get("terrainType") or request.form.get("tipo"),
            endereco=request.form.get("address") or request.form.get("endereco"),
            bairro=request.form.get("neighborhood") or request.form.get("bairro"),
            cidade=request.form.get("city") or request.form.get("cidade"),
            referencia=request.form.get("reference") or request.form.get("referencia"),
            frente=request.form.get("front") or request.form.get("frente"),
            fundo=request.form.get("depth") or request.form.get("fundo"),
            area=request.form.get("area"),
            topografia=request.form.get("topography") or request.form.get("topografia"),
            testada=request.form.get("frontage") or request.form.get("testada") or request.form.get("front") or request.form.get("frente"),
            observacoes=request.form.get("observations") or request.form.get("observacoes"),
            infraestrutura=request.form.get("infraestrutura"),
            vendedor=request.form.get("seller") or request.form.get("vendedor") or g.usuario_atual.nome,
            contato=request.form.get("contact") or request.form.get("contato") or g.usuario_atual.telefone,
            imagens=", ".join(fotos_salvas) if fotos_salvas else None,
        )
        db.session.add(t)
        db.session.commit()
        return jsonify({"sucesso": True, "mensagem": "Terreno cadastrado com sucesso!", "id": t.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"sucesso": False, "mensagem": "Erro interno ao salvar terreno."}), 500


@app.route("/api/terrenos/meus-anuncios", methods=["GET"])
@requer_autenticacao
def listar_meus_anuncios():
    """Lista apenas anúncios pertencentes ao usuário logado (Semana 2)."""
    terrenos = (
        db.session.query(Terreno)
        .filter_by(id_usuario=g.usuario_atual.id)
        .order_by(Terreno.criado_em.desc())
        .all()
    )
    resultado = []
    for t in terrenos:
        fotos = [f"/Gaion/imagens/uploads/{img.strip()}" for img in t.imagens.split(",")] if t.imagens else []
        resultado.append({
            "id": t.id,
            "titulo": t.titulo or "",
            "preco": t.preco,
            "cidade": t.cidade,
            "tipo": t.tipo,
            "area": t.area,
            "topografia": t.topografia,
            "infraestrutura": t.infraestrutura or "",
            "imagem": fotos[0] if fotos else "/Gaion/imagens/placeholder.png",
            "imagens": fotos,
            "criado_em": t.criado_em.strftime("%d/%m/%Y") if t.criado_em else "",
        })
    return jsonify({"sucesso": True, "terrenos": resultado}), 200


@app.route("/api/terrenos", methods=["GET"])
def listar_todos_terrenos():
    """Listagem pública básica dos anúncios."""
    terrenos = db.session.query(Terreno).order_by(Terreno.criado_em.desc()).all()
    resultado = []
    for t in terrenos:
        fotos = [f"/Gaion/imagens/uploads/{img.strip()}" for img in t.imagens.split(",")] if t.imagens else []
        resultado.append({
            "id": t.id,
            "titulo": t.titulo or "",
            "preco": t.preco,
            "cidade": t.cidade or "",
            "bairro": t.bairro or "",
            "endereco": t.endereco or "",
            "referencia": t.referencia or "",
            "tipo": t.tipo or "",
            "frente": t.frente or "",
            "fundo": t.fundo or "",
            "largura": t.frente or "",
            "comprimento": t.fundo or "",
            "area": t.area or "",
            "topografia": t.topografia or "",
            "testada": t.testada or "",
            "infraestrutura": t.infraestrutura or "",
            "vendedor": t.vendedor or "",
            "contato": t.contato or "",
            "imagem": fotos[0] if fotos else "/Gaion/imagens/placeholder.png",
            "imagens": fotos,
        })
    return jsonify(resultado), 200


@app.route("/api/terrenos/<int:terreno_id>", methods=["GET"])
def obter_terreno(terreno_id: int):
    """Retorna os detalhes completos de um terreno específico para a tela de compra."""
    t = db.session.get(Terreno, terreno_id)
    if not t:
        return jsonify({"sucesso": False, "mensagem": "Terreno não encontrado."}), 404

    fotos = [f"/Gaion/imagens/uploads/{img.strip()}" for img in t.imagens.split(",")] if t.imagens else []

    return jsonify({
        "id": t.id,
        "id_usuario": t.id_usuario,
        "titulo": t.titulo or "",
        "preco": t.preco or "",
        "tipo": t.tipo or "",
        "endereco": t.endereco or "",
        "bairro": t.bairro or "",
        "cidade": t.cidade or "",
        "referencia": t.referencia or "",
        "frente": t.frente or "",
        "fundo": t.fundo or "",
        "largura": t.frente or "",
        "comprimento": t.fundo or "",
        "area": t.area or "",
        "topografia": t.topografia or "",
        "testada": t.testada or "",
        "observacoes": t.observacoes or "",
        "infraestrutura": t.infraestrutura or "",
        "vendedor": t.vendedor or "",
        "contato": t.contato or "",
        "imagem": fotos[0] if fotos else "/Gaion/imagens/placeholder.png",
        "imagens": fotos,
        "criado_em": t.criado_em.strftime("%d/%m/%Y") if t.criado_em else "",
    }), 200


# ── Servir Imagens e Verificação de Saúde ─────────────────────────────────────
@app.route("/Gaion/imagens/uploads/<path:filename>", methods=["GET"])
@app.route("/imagens/uploads/<path:filename>", methods=["GET"])
def servir_upload(filename: str):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


@app.route("/Gaion/<path:filename>", methods=["GET"])
def servir_gaion(filename: str):
    return send_from_directory(os.path.join(app.root_path, "Gaion"), filename)


@app.route("/Universal/<path:filename>", methods=["GET"])
def servir_universal(filename: str):
    return send_from_directory(os.path.join(app.root_path, "Gaion", "Universal"), filename)


@app.route("/fonts/<path:filename>", methods=["GET"])
def servir_fonts(filename: str):
    return send_from_directory(os.path.join(app.root_path, "Gaion", "fonts"), filename)


@app.route("/api/health", methods=["GET"])
def health():
    try:
        db.session.execute(text("SELECT 1"))
        return jsonify({"status": "ok", "db": "postgresql", "projeto": "Gaion"}), 200
    except Exception as e:
        return jsonify({"status": "erro", "detalhe": str(e)}), 503


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
        print("[Gaion] Tabelas de Clientes e Terrenos sincronizadas no PostgreSQL.")

    print("[Gaion] API rodando em http://localhost:5000 (Semanas 1 e 2)")
    app.run(host="localhost", port=5000, debug=True)
