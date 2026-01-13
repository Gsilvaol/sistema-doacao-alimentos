document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (!token) window.location.href = 'login.html';

  // Carrega doações do usuário
  await carregarDoacoes();

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  });
});

async function carregarDoacoes() {
  try {
    const response = await fetch('http://localhost:5000/api/acompanhamento-doacoes', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const doacoes = await response.json();

    const lista = document.getElementById('listaDoacoes');
    if (doacoes.length === 0) {
      lista.innerHTML = '<p class="sem-doacoes">Nenhuma doação encontrada.</p>';
      return;
    }

    lista.innerHTML = doacoes.map(doacao => `
      <div class="doacao-card">
        <h3>${doacao.descricao}</h3>
        <div class="doacao-info">
          <p><strong>Quantidade:</strong> ${doacao.quantidade}</p>
          <p><strong>Data:</strong> ${new Date(doacao.data_validade).toLocaleDateString('pt-BR')}</p>
          <p><strong>Status:</strong> <span class="status status-${doacao.status}">${doacao.status}</span></p>
          ${doacao.instituicao ? `<p><strong>Instituição:</strong> ${doacao.instituicao}</p>` : ''}
        </div>
      </div>
    `).join('');
  } catch (error) {
    // showAlert deve vir de modals.js
    if (typeof showAlert !== 'undefined') { // Verifica se showAlert está disponível globalmente
        showAlert('Erro', error.message || 'Falha ao carregar doações.', 'error');
    } else {
        console.error('Erro:', error);
        alert('Erro: ' + (error.message || 'Falha ao carregar doações.'));
    }
  }
}