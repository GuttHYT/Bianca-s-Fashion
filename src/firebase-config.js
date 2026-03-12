// firebase-config.js

// Importações do Firebase (CDN modular)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut 
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

// Sua configuração (do projeto coolgame-ba369)
const firebaseConfig = {
  apiKey: "AIzaSyD95ZoNS_W_xk6KGMz3atH5HeUfsjgytQg",
  authDomain: "coolgame-ba369.firebaseapp.com",
  projectId: "coolgame-ba369",
  storageBucket: "coolgame-ba369.firebasestorage.app",
  messagingSenderId: "561227875741",
  appId: "1:561227875741:web:8c9e37e5000dfa74c09b74",
  measurementId: "G-RM75DS1B12"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Função de criar conta
window.criarConta = function() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (!email || !password) {
    alert("Preencha email e senha!");
    return;
  }

  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      alert("Conta criada com sucesso! Bem-vinda(o), " + userCredential.user.email);
    })
    .catch((error) => {
      let msg = "Erro ao criar conta: ";
      if (error.code === 'auth/email-already-in-use') msg += "Esse email já está em uso.";
      else if (error.code === 'auth/weak-password') msg += "Senha muito fraca (use pelo menos 6 caracteres).";
      else if (error.code === 'auth/invalid-email') msg += "Email inválido.";
      else msg += error.message;
      alert(msg);
    });
};

// Função de entrar
window.entrar = function() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (!email || !password) {
    alert("Preencha email e senha!");
    return;
  }

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      alert("Logado com sucesso! Olá, " + userCredential.user.email);
    })
    .catch((error) => {
      let msg = "Erro ao entrar: ";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        msg += "Email ou senha incorretos.";
      } else {
        msg += error.message;
      }
      alert(msg);
    });
};

// Função de sair
window.sair = function() {
  signOut(auth)
    .then(() => {
      alert("Você saiu da conta.");
    })
    .catch((error) => {
      alert("Erro ao sair: " + error.message);
    });
};

// Monitora o estado de autenticação (atualiza a tela automaticamente)
onAuthStateChanged(auth, (user) => {
  const status = document.getElementById('auth-status');
  const form = document.getElementById('auth-form');
  
  if (user) {
    status.innerHTML = `
      Bem-vinda(o), <strong>${user.email}</strong> 
      <button onclick="sair()">Sair</button>
    `;
    if (form) form.style.display = 'none';
  } else {
    status.innerHTML = "Não está logado";
    if (form) form.style.display = 'block';
  }
});