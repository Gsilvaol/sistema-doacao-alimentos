document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  // Carrega doações disponíveis
  await carregarDoacoesDisponiveis();

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  });

  // Filtros
  document.getElementById('filtroCategoria').addEventListener('change', carregarDoacoesDisponiveis);
  document.getElementById('buscaDoacao').addEventListener('input', carregarDoacoesDisponiveis);
});

// Carrega doações da API
async function carregarDoacoesDisponiveis() {
  const categoria = document.getElementById('filtroCategoria').value;
  const busca = document.getElementById('buscaDoacao').value;

  try {
    
    const response = await fetch(`http://localhost:5000/api/doacoes/disponiveis?categoria=<span class="math-inline">\{encodeURIComponent\(categoria\)\}&busca\=</span>{encodeURIComponent(busca)}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensagem || 'Erro ao carregar doações.');
    }

    const doacoes = await response.json();
    renderizarDoacoes(doacoes);
  } catch (error) {
    // Usando a showAlert do modals.js (se for carregado no HTML)
    if (typeof showAlert !== 'undefined') {
        showAlert('Erro', error.message || 'Não foi possível carregar as doações.', 'error');
    } else {
        console.error('Erro:', error);
        alert('Erro: ' + (error.message || 'Não foi possível carregar as doações.'));
    }
  }
}

// Renderiza a lista de doações
function renderizarDoacoes(doacoes) {
  const listaDoacoes = document.getElementById('listaDoacoes');

  if (doacoes.length === 0) {
    listaDoacoes.innerHTML = '<p class="sem-doacoes">Nenhuma doação disponível no momento.</p>';
    return;
  }

  listaDoacoes.innerHTML = doacoes.map(doacao => `
    <div class="doacao-card">
      <h3>${doacao.descricao}</h3>
      <div class="doacao-info">
        <p><strong>Quantidade:</strong> ${doacao.quantidade}</p>
        <p><strong>Validade:</strong> ${new Date(doacao.data_validade).toLocaleDateString('pt-BR')}</p>
        <p><strong>Doador:</strong> ${doacao.doador_nome || 'Anônimo'}</p>
        <p><strong>Categoria:</strong> ${doacao.categoria}</p>
      </div>
      <button class="solicitar-btn" onclick="solicitarDoacao(${doacao.id})">
        <i class="fas fa-hand-holding-heart"></i> Solicitar Doação
      </button>
    </div>
  `).join('');
}

// Solicita uma doação
async function solicitarDoacao(doacaoId) {
  try {
    // showConfirm deve ser chamado de modals.js
    const confirmacao = await showConfirm(
      'Confirmar Solicitação',
      'Deseja solicitar esta doação?'
    );

    if (confirmacao) {
      const response = await fetch('http://localhost:5000/api/solicitacoes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ doacao_id: doacaoId })
      });

      if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.mensagem || 'Erro ao solicitar doação');
      }

      showAlert('Sucesso', 'Solicitação enviada com sucesso!', 'success');
      await carregarDoacoesDisponiveis(); // Atualiza a lista
    }
  } catch (error) {
    // Usando a showAlert do modals.js
    if (typeof showAlert !== 'undefined') {
        showAlert('Erro', error.message || 'Erro ao solicitar doação', 'error');
    } else {
        console.error('Erro:', error);
        alert('Erro: ' + (error.message || 'Erro ao solicitar doação'));
    }
  }
}

