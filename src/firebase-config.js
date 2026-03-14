// firebase-config.js

// Função criar conta
window.criarConta = function() {
  const email = document.getElementById('email')?.value?.trim();
  const password = document.getElementById('password')?.value;

  if (!email || !password) {
    alert("Preencha email e senha!");
    return;
  }

  window.createUserWithEmailAndPassword(window.auth, email, password)
    .then((userCredential) => {
      alert("Conta criada! Bem-vinda(o), " + userCredential.user.email);
      console.log("Criação OK:", userCredential.user.email);
    })
    .catch((error) => {
      console.error("Erro criar conta:", error.code, error.message);
      let msg = "Erro ao criar: ";
      if (error.code.includes('already-in-use')) msg += "Email já usado.";
      else if (error.code.includes('weak-password')) msg += "Senha fraca (mín 6 chars).";
      else if (error.code.includes('invalid-email')) msg += "Email inválido.";
      else msg += error.message;
      alert(msg);
    });
};

// Função entrar
window.entrar = function() {
  const email = document.getElementById('email')?.value?.trim();
  const password = document.getElementById('password')?.value;

  if (!email || !password) {
    alert("Preencha email e senha!");
    return;
  }

  window.signInWithEmailAndPassword(window.auth, email, password)
    .then((userCredential) => {
      alert("Logado! Olá, " + userCredential.user.email);
      console.log("Login OK:", userCredential.user.email);
    })
    .catch((error) => {
      console.error("Erro login:", error.code, error.message);
      let msg = "Erro ao entrar: ";
      if (error.code.includes('user-not-found') || error.code.includes('wrong-password')) msg += "Email/senha errados.";
      else msg += error.message;
      alert(msg);
    });
};

// Sair
window.sair = function() {
  window.signOut(window.auth)
    .then(() => {
      alert("Você saiu.");
      console.log("Logout OK");
    })
    .catch((error) => {
      alert("Erro ao sair: " + error.message);
      console.error("Erro logout:", error);
    });
};

// Listener auth (atualiza status!)
window.onAuthStateChanged(window.auth, (user) => {
  console.log("onAuthStateChanged disparado! User:", user ? user.email : "null");

  const status = document.getElementById('auth-status');
  const form = document.getElementById('auth-form');

  if (status) {
    if (user) {
      status.innerHTML = `Bem-vinda(o), <strong>${user.email}</strong> <button onclick="sair()">Sair</button>`;
      if (form) form.style.display = 'none';
    } else {
      status.innerHTML = "Não está logado";
      if (form) form.style.display = 'block';
    }
  } else {
    console.warn("Elemento #auth-status não encontrado no DOM!");
  }
});

// Adicionar produto (exemplo)
window.adicionarProduto = async function() {
  const nome = document.getElementById('nome-prod')?.value;
  const preco = parseFloat(document.getElementById('preco-prod')?.value);
  // ... pegue os outros campos

  if (!nome || isNaN(preco)) return alert("Nome e preço obrigatórios!");

  try {
    await window.addDoc(window.collection(window.db, "produtos"), {
      nome, preco, /* outros campos */ data: new Date()
    });
    alert("Produto adicionado! 💖");
  } catch (e) {
    console.error("Erro add produto:", e);
    alert("Erro: " + e.message);
  }
};

// Lista produtos
window.onSnapshot(window.collection(window.db, "produtos"), (snapshot) => {
  const lista = document.getElementById('lista-produtos');
  if (lista) {
    lista.innerHTML = '';
    snapshot.forEach((docSnap) => {
      const p = docSnap.data();
      const id = docSnap.id;

      let produtoHTML = `
        <div class="produto" data-doc-id="${id}">
          ${p.imagem ? `<img src="${p.imagem}" alt="${p.nome || 'Produto'}">` : '<p>Sem imagem</p>'}
          <h3>${p.nome}</h3>
          <p>R$ ${p.preco?.toFixed(2) || '—'}</p>
          <p>${p.descricao || ''}</p>
          <small>Tamanho: ${p.tamanho || '—'} | Cor: ${p.cor || '—'}</small>
          <p><strong>Disponível:</strong> ${p.quantidade ?? 0} unidades</p>
      `;

      // Botão de adicionar ao carrinho (só para não-admin)
      if (!isAdmin) {
        produtoHTML += `
          <button class="btn-comprar" 
                  onclick="adicionarAoCarrinho('${id}', '${p.nome.replace(/'/g, "\\'")}', ${p.preco || 0}, '${(p.imagem || '').replace(/'/g, "\\'")}', ${p.quantidade ?? 0})">
            Adicionar ao Carrinho
          </button>
        `;
      }

      // Botões admin (já tem, mas corrigindo a chamada completa)
      if (isAdmin) {
        produtoHTML += `
          <div class="admin-actions" style="margin-top:10px;">
            <button onclick="editarProduto(
              '${id}',
              '${p.nome.replace(/'/g, "\\'")}',
              ${p.preco || 0},
              '${(p.descricao || '').replace(/'/g, "\\'")}',
              '${(p.tamanho || '').replace(/'/g, "\\'")}',
              '${(p.cor || '').replace(/'/g, "\\'")}',
              '${(p.imagem || '').replace(/'/g, "\\'")}',
              ${p.quantidade ?? 0}
            )">Editar</button>
            <button onclick="deletarProduto('${id}')">Deletar</button>
          </div>
        `;
      }

      produtoHTML += `</div>`;
      lista.innerHTML += produtoHTML;
    });
  }
});



// Listener auth (atualiza status!)
window.onAuthStateChanged(window.auth, (user) => {
  console.log("onAuthStateChanged disparado! User:", user ? user.email : "null");

  const status = document.getElementById('auth-status');
  const form = document.getElementById('auth-form');
  const abaAdmin = document.getElementById('aba-admin');
  const naoLogadoConteudo = document.getElementById('nao-logado-conteudo');
  const logadoConteudo = document.getElementById('logado-conteudo');

  // Defina aqui seu email de admin (ou uma lista de emails)
  const adminEmails = ["gutthacker01@gmail.com", "Bd912468@icloud.com"]; // adicione mais se quiser
  const isAdmin = user && adminEmails.includes(user.email?.toLowerCase().trim());

  if (status) {
    if (user) {
      status.innerHTML = `Bem-vinda(o), <strong>${user.email}</strong> <button onclick="sair()">Sair</button>`;
      if (form) form.style.display = 'none';

      // Mostra conteúdo logado
      if (naoLogadoConteudo) naoLogadoConteudo.style.display = 'none';
      if (logadoConteudo) logadoConteudo.style.display = 'block';

      // Controle da aba admin
      if (abaAdmin) {
        abaAdmin.style.display = isAdmin ? 'block' : 'none';
      }
    } else {
      status.innerHTML = "Não está logado";
      if (form) form.style.display = 'block';
      if (abaAdmin) abaAdmin.style.display = 'none';

      // Mostra "em breve" e esconde logado
      if (naoLogadoConteudo) naoLogadoConteudo.style.display = 'block';
      if (logadoConteudo) logadoConteudo.style.display = 'none';
    }
  } else {
    console.warn("Elemento #auth-status não encontrado!");
  }

  /* console.log("Usuário é admin?", isAdmin); */ /*Aqui mostra no console, se o email é admin*/
});

// Checagem periódica extra (a cada 5 segundos) pra reforçar
setInterval(() => {
  const currentUser = window.auth?.currentUser;
  if (currentUser) {
    const adminEmails = ["gutthacker01@gmail.com", "Bd912468@icloud.com"]; 
    const isAdmin = adminEmails.includes(currentUser.email?.toLowerCase().trim());

    const abaAdmin = document.getElementById('aba-admin');
    if (abaAdmin) {
      abaAdmin.style.display = isAdmin ? 'block' : 'none';
    }
  }
}, 5000);  // 5000ms = 5 segundos (bem leve, não pesa nada)

// Função adicionar produto (melhorada: limpa form)
window.adicionarProduto = async function() {
  const nome = document.getElementById('nome-prod')?.value.trim();
  const precoStr = document.getElementById('preco-prod')?.value;
  const desc = document.getElementById('desc-prod')?.value.trim();
  const tamanho = document.getElementById('tamanho-prod')?.value.trim();
  const cor = document.getElementById('cor-prod')?.value.trim();
  const imagem = document.getElementById('imagem-prod')?.value.trim();
  const quantidadeStr = document.getElementById('quantidade-prod')?.value;

  const preco = parseFloat(precoStr);
  if (!nome || isNaN(preco)) return alert("Nome e preço (número válido) são obrigatórios!");

  const quantidade = parseInt(quantidadeStr) || 0;  // default 0 se vazio

  try {
    await window.addDoc(window.collection(window.db, "produtos"), {
      nome,
      preco,
      descricao: desc || '',
      tamanho: tamanho || '',
      cor: cor || '',
      imagem: imagem || '',
      quantidade: quantidade,
      criadoEm: new Date()
    });
    alert("Produto adicionado com sucesso! 💖");
    // Limpa os campos
    ['nome-prod', 'preco-prod', 'desc-prod', 'tamanho-prod', 'cor-prod', 'imagem-prod'].forEach(id => {
      document.getElementById(id).value = '';
    });
  } catch (e) {
    console.error("Erro ao adicionar:", e);
    alert("Erro: " + e.message);
  }
};

// Função deletar produto
window.deletarProduto = async function(docId) {
  if (!confirm("Tem certeza que quer deletar esse produto?")) return;

  try {
    await window.deleteDoc(window.doc(window.db, "produtos", docId));
    alert("Produto deletado!");
  } catch (e) {
    console.error("Erro ao deletar:", e);
    alert("Erro: " + e.message);
  }
};

// Função editar produto (preenche form e muda botão pra update)
window.editarProduto = function(docId, nome, preco, desc, tamanho, cor, imagem, quantidade) {
  document.getElementById('nome-prod').value = nome;
  document.getElementById('preco-prod').value = preco;
  document.getElementById('desc-prod').value = desc || '';
  document.getElementById('tamanho-prod').value = tamanho || '';
  document.getElementById('cor-prod').value = cor || '';
  document.getElementById('imagem-prod').value = imagem || '';
  document.getElementById('quantidade-prod').value = quantidade ?? 0;

  // Muda botão pra "Atualizar"
  const btn = document.getElementById('btn-salvar-prod');
  btn.textContent = "Atualizar Produto";
  btn.onclick = () => atualizarProduto(docId);
};

// Função atualizar produto (chamada após editar)
window.atualizarProduto = async function(docId) {
  const nome = document.getElementById('nome-prod')?.value.trim();
  const precoStr = document.getElementById('preco-prod')?.value;
  const desc = document.getElementById('desc-prod')?.value.trim();
  const tamanho = document.getElementById('tamanho-prod')?.value.trim();
  const cor = document.getElementById('cor-prod')?.value.trim();
  const imagem = document.getElementById('imagem-prod')?.value.trim();
  const quantidadeStr = document.getElementById('quantidade-prod')?.value;
  const quantidade = parseInt(quantidadeStr) || 0;

  const preco = parseFloat(precoStr);
  if (!nome || isNaN(preco)) return alert("Nome e preço obrigatórios!");

  try {
    await window.setDoc(window.doc(window.db, "produtos", docId), {
      nome, 
      preco, 
      descricao: desc || '', 
      tamanho: tamanho || '', 
      cor: cor || '', 
      imagem: imagem || '',
      quantidade: quantidade,
      atualizadoEm: new Date()
    }, { merge: true });

    alert("Produto atualizado! 💖");

    // Volta botão pro normal
    const btn = document.getElementById('btn-salvar-prod');
    btn.textContent = "Adicionar Produto";
    btn.onclick = window.adicionarProduto;

    // Limpa form
    ['nome-prod', 'preco-prod', 'desc-prod', 'tamanho-prod', 'cor-prod', 'imagem-prod', 'quantidade-prod'].forEach(id => {
      document.getElementById(id).value = '';
    });

    // Força atualização imediata (opcional, mas ajuda em alguns casos de delay no listener)
    // Isso não é estritamente necessário, pois onSnapshot já reage ao setDoc
    // Mas se você perceber delay, descomente a linha abaixo:
    // document.getElementById('lista-produtos').innerHTML = '';  // limpa temporariamente e deixa o snapshot recarregar

  } catch (e) {
    console.error("Erro ao atualizar:", e);
    alert("Erro: " + e.message);
  }
};

// Renderiza lista de produtos (com botões edit/delete só se na aba admin)
window.onSnapshot(window.collection(window.db, "produtos"), (snapshot) => {
  const lista = document.getElementById('lista-produtos');
  if (!lista) return;

  lista.innerHTML = '';
  snapshot.forEach((docSnap) => {
    const p = docSnap.data();
    const id = docSnap.id;
    lista.innerHTML += `
      <div class="produto">
        ${p.imagem ? `<img src="${p.imagem}" width="200" alt="${p.nome}">` : '<p>Sem foto</p>'}
        <h3>${p.nome}</h3>
        <p>R$ ${p.preco?.toFixed(2) || '—'}</p>
        <p>${p.descricao || ''}</p>
        <small>Tamanho: ${p.tamanho || '—'} | Cor: ${p.cor || '—'}</small>
        <p><strong>Disponível:</strong> ${p.quantidade ?? 0} unidades</p>
        <div class="admin-actions" style="margin-top:10px;">
          <button onclick="editarProduto('${id}', '${p.nome}', ${p.preco}, '${p.descricao || ''}', '${p.tamanho || ''}', '${p.cor || ''}', '${p.imagem || ''}', '${p.quantidade || ''}')">Editar</button>
          <button onclick="deletarProduto('${id}')">Deletar</button>
        </div>
      </div>
    `;
  });

// Renderiza lista de produtos (botões edit/delete só para admin)
window.onSnapshot(window.collection(window.db, "produtos"), (snapshot) => {
  const lista = document.getElementById('lista-produtos');
  if (!lista) return;

  lista.innerHTML += `
  <div class="produto" data-doc-id="${id}">
    ${p.imagem ? `<img src="${p.imagem}" width="200" alt="${p.nome}">` : '<p>Sem foto</p>'}
    <h3>${p.nome}</h3>
    <p>R$ ${p.preco?.toFixed(2) || '—'}</p>
    <p>${p.descricao || ''}</p>
    <small>Tamanho: ${p.tamanho || '—'} | Cor: ${p.cor || '—'}</small>
    <p><strong>Disponível:</strong> ${p.quantidade ?? 0} unidades</p>
    <!-- NÃO coloca os botões aqui mais -->
  </div>
`;

  // Pegue o usuário atual para saber se é admin
  const currentUser = window.auth?.currentUser;
  const adminEmails = ["gutthacker01@gmail.com", "Bd912468@icloud.com"]; // mesma lista que usamos antes
  const isAdmin = currentUser && adminEmails.includes(currentUser.email?.toLowerCase().trim());

  snapshot.forEach((docSnap) => {
    const p = docSnap.data();
    const id = docSnap.id;

    // HTML base do produto
    let produtoHTML = `
      <div class="produto">
        ${p.imagem ? `<img src="${p.imagem}" width="200" alt="${p.nome}">` : '<p>Sem foto</p>'}
        <h3>${p.nome}</h3>
        <p>R$ ${p.preco?.toFixed(2) || '—'}</p>
        <p>${p.descricao || ''}</p>
        <small>Tamanho: ${p.tamanho || '—'} | Cor: ${p.cor || '—'}</small>
    `;

/*  // Só adiciona os botões se for admin
    if (isAdmin) {
      produtoHTML += `
        <div class="admin-actions" style="margin-top:10px;">
          <button onclick="editarProduto('${id}', '${p.nome.replace(/'/g, "\\'")}', ${p.preco}, '${(p.descricao || '').replace(/'/g, "\\'")}', '${(p.tamanho || '').replace(/'/g, "\\'")}', '${(p.cor || '').replace(/'/g, "\\'")}', '${(p.imagem || '').replace(/'/g, "\\'")}')">Editar</button>
          <button onclick="deletarProduto('${id}')">Deletar</button>
        </div>
      `;
    }
*/
    produtoHTML += `</div>`;

    lista.innerHTML += produtoHTML;
  });

  // Se não tiver produtos, mostra uma mensagem amigável
  if (snapshot.empty) {
    lista.innerHTML = '<p style="text-align:center; color:#777;">Nenhum produto cadastrado ainda 💕</p>';
  }
});

// Verificação a cada 0.5 segundo para mostrar/esconder botões admin
setInterval(() => {
  const currentUser = window.auth?.currentUser;
  if (!currentUser) return; // não logado → nada a fazer

  const adminEmails = ["gutthacker01@gmail.com", "Bd912468@icloud.com"];
  const isAdmin = adminEmails.includes(currentUser.email?.toLowerCase().trim());

  // Procura todos os produtos já renderizados na página
  document.querySelectorAll('.produto').forEach(produto => {
    let actionsDiv = produto.querySelector('.admin-actions');

    if (isAdmin) {
      // Se é admin e ainda não tem os botões → cria
      if (!actionsDiv) {
        actionsDiv = document.createElement('div');
        actionsDiv.className = 'admin-actions';
        actionsDiv.style.marginTop = '10px';

        // Pega o ID do produto (você precisa ter salvo o docId no elemento, veja abaixo)
        const docId = produto.dataset.docId; // ← vamos adicionar isso na renderização

        if (docId) {
          actionsDiv.innerHTML = `
            <button onclick="editarProduto('${docId}', /* passe os outros params se quiser */)">Editar</button>
            <button onclick="deletarProduto('${docId}')">Deletar</button>
          `;
          produto.appendChild(actionsDiv);
        }
        
      
      }

      produtoHTML += `
        <div class="admin-actions" style="margin-top:10px;">
          <button onclick="editarProduto(
            '${id}',
            '${p.nome.replace(/'/g, "\\'")}',
            ${p.preco || 0},
            '${(p.descricao || '').replace(/'/g, "\\'")}',
            '${(p.tamanho || '').replace(/'/g, "\\'")}',
            '${(p.cor || '').replace(/'/g, "\\'")}',
            '${(p.imagem || '').replace(/'/g, "\\'")}',
            ${p.quantidade ?? 0}
          )">Editar</button>
          <button onclick="deletarProduto('${id}')">Deletar</button>
        </div>
      `;
      
      actionsDiv.style.display = 'block';
    } else {
      // Não é admin → esconde se existir
      if (actionsDiv) {
        actionsDiv.style.display = 'none';
      }
    }
  });
}, 500); 
  
});console.log("firebase-config.js atualizado com admin functions OK!");

window.adicionarAoCarrinho = function(id, nome, preco, imagem, estoque) {
  if (estoque <= 0) {
    alert("Produto esgotado no momento 💔");
    return;
  }

  let carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');

  const itemExistente = carrinho.find(item => item.id === id);
  if (itemExistente) {
    itemExistente.quantidade += 1;
  } else {
    carrinho.push({ id, nome, preco, imagem, quantidade: 1 });
  }

  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  alert(`${nome} adicionado ao carrinho! 🛒`);

  atualizarContadorCarrinho(); // função abaixo
};

function atualizarContadorCarrinho() {
  const carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
  const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
  document.getElementById('contador-carrinho').textContent = totalItens;
}

// Chame no onload e após adicionar
window.addEventListener('load', atualizarContadorCarrinho);