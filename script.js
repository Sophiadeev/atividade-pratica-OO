// ===============================
// VARIÁVEIS GLOBAIS
// ===============================

let usuarios = [];
let fotoAtual = "";
let editandoId = null;
let ordemAtual = "ASC";

// ===============================
// CLASSE USUARIO (POO)
// ===============================

class Usuario {
  constructor(id, nome, idade, foto) {
    this.id = id;
    this.nome = nome;
    this.idade = Number(idade);
    this.foto = foto;
  }
}

// ===============================
// LOCAL STORAGE
// ===============================

function salvarNoStorage() {
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
}

function carregarDoStorage() {
  let dados = localStorage.getItem("usuarios");
  if (dados) {
    usuarios = JSON.parse(dados);
  }
}

// ===============================
// CÂMERA
// ===============================

function ativarCamera() {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      document.getElementById("video").srcObject = stream;
    })
    .catch(() => {
      alert("Permissão de câmera negada.");
    });
}

function capturarFoto() {
  let video = document.getElementById("video");
  let canvas = document.getElementById("canvas");
  let context = canvas.getContext("2d");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  context.drawImage(video, 0, 0);

  fotoAtual = canvas.toDataURL("image/png");

  document.getElementById("dragArea").innerHTML =
    `<img src="${fotoAtual}" width="100">`;
}

// ===============================
// SALVAR / EDITAR
// ===============================

function salvarUsuario() {

  let nome = document.getElementById("nome").value.trim();
  let idade = document.getElementById("idade").value;

  // VALIDAÇÃO INTELIGENTE
  let erro = document.getElementById("erro");
  erro.innerText = "";

  if (nome.length < 3) {
    erro.innerText = "Nome deve ter pelo menos 3 caracteres.";
    return;
  }

  if (idade <= 0) {
    erro.innerText = "Idade deve ser maior que 0.";
    return;
  }

  if (!editandoId && usuarios.some(u => u.nome.toLowerCase() === nome.toLowerCase())) {
    erro.innerText = "Nome já cadastrado.";
    return;
  }

  if (editandoId) {

    usuarios = usuarios.map(u =>
      u.id === editandoId
        ? { ...u, nome, idade: Number(idade) }
        : u
    );

    editandoId = null;

  } else {

    let novo = new Usuario(
      Date.now(),
      nome,
      idade,
      fotoAtual
    );

    usuarios.push(novo);
  }

  salvarNoStorage();
  renderizar();
  limparFormulario();
}

// ===============================
// RENDERIZAR LISTA
// ===============================

function renderizar(lista = usuarios) {

  let container = document.getElementById("listaUsuarios");
  container.innerHTML = "";

  lista.forEach(u => {
    container.innerHTML += `
      <div class="card">
        <img src="${u.foto}">
        <h3>${u.nome}</h3>
        <p>${u.idade} anos</p>
        <button onclick="editarUsuario(${u.id})">Editar</button>
        <button onclick="excluirUsuario(${u.id})">Excluir</button>
      </div>
    `;
  });

  atualizarContador();
  atualizarEstatisticas();
}

// ===============================
// EDITAR
// ===============================

function editarUsuario(id) {
  let usuario = usuarios.find(u => u.id === id);

  document.getElementById("nome").value = usuario.nome;
  document.getElementById("idade").value = usuario.idade;

  editandoId = id;
}

// ===============================
// EXCLUIR
// ===============================

function excluirUsuario(id) {
  usuarios = usuarios.filter(u => u.id !== id);
  salvarNoStorage();
  renderizar();
}

// ===============================
// ORDENAR
// ===============================

function ordenarUsuarios() {

  usuarios.sort((a, b) =>
    ordemAtual === "ASC"
      ? a.idade - b.idade
      : b.idade - a.idade
  );

  ordemAtual = ordemAtual === "ASC" ? "DESC" : "ASC";

  document.getElementById("btnOrdenar").innerText =
    "Ordenar Idade (" + ordemAtual + ")";

  salvarNoStorage();
  renderizar();
}

// ===============================
// FILTRO DINÂMICO
// ===============================

function filtrarUsuarios() {

  let termo = document.getElementById("busca").value.toLowerCase();

  let filtrados = usuarios.filter(u =>
    u.nome.toLowerCase().includes(termo)
  );

  renderizar(filtrados);
}

// ===============================
// BUSCAR POR BOTÃO
// ===============================

function buscarPorNome() {

  let termo = document.getElementById("busca").value.toLowerCase();

  let resultado = usuarios.filter(u =>
    u.nome.toLowerCase() === termo
  );

  renderizar(resultado);
}

// ===============================
// CONTADOR
// ===============================

function atualizarContador() {
  document.getElementById("contador").innerText =
    "Total de usuários: " + usuarios.length;
}

// ===============================
// ESTATÍSTICAS
// ===============================

function atualizarEstatisticas() {

  if (usuarios.length === 0) {
    document.getElementById("estatisticas").innerText = "";
    return;
  }

  let total = usuarios.length;

  let media = (
    usuarios.reduce((soma, u) => soma + u.idade, 0) / total
  ).toFixed(1);

  let maior = Math.max(...usuarios.map(u => u.idade));
  let menor = Math.min(...usuarios.map(u => u.idade));

  document.getElementById("estatisticas").innerText =
    `Média: ${media} | Maior: ${maior} | Menor: ${menor}`;
}

// ===============================
// LIMPAR TODOS
// ===============================

function limparTodos() {
  if (confirm("Tem certeza que deseja apagar todos?")) {
    usuarios = [];
    salvarNoStorage();
    renderizar();
  }
}

// ===============================
// TEMA DARK / LIGHT
// ===============================

function alternarTema() {
  document.body.classList.toggle("dark");

  localStorage.setItem("tema",
    document.body.classList.contains("dark")
  );
}

function carregarTema() {
  if (localStorage.getItem("tema") === "true") {
    document.body.classList.add("dark");
  }
}

// ===============================
// LIMPAR FORM
// ===============================

function limparFormulario() {
  document.getElementById("nome").value = "";
  document.getElementById("idade").value = "";
  document.getElementById("dragArea").innerHTML =
    "Arraste a foto capturada aqui";
  fotoAtual = "";
}

// ===============================
// INICIALIZAÇÃO
// ===============================

carregarDoStorage();
carregarTema();
renderizar();