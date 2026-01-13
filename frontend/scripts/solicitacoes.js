document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (!token) window.location.href = 'login.html';

  // Carrega solicitações
  await carregarSolicitacoes();

  // Filtro por status
  document.getElementById('filtroStatus').addEventListener('change', carregarSolicitacoes);

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  });
});

async function carregarSolicitacoes() {
  const status = document.getElementById('filtroStatus').value;
  
  try {
    const response = await fetch(`/api/minhas-solicitacoes?status=${status}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const solicitacoes = await response.json();

    const lista = document.getElementById('listaSolicitacoes');
    if (solicitacoes.length === 0) {
      lista.innerHTML = '<p class="sem-resultados">Nenhuma solicitação encontrada.</p>';
      return;
    }

    lista.innerHTML = solicitacoes.map(sol => `
      <div class="solicitacao-card">
        <h3>${sol.doacao_descricao}</h3>
        <div class="solicitacao-info">
          <p><strong>Quantidade:</strong> ${sol.quantidade}</p>
          <p><strong>Data:</strong> ${new Date(sol.data_solicitacao).toLocaleDateString('pt-BR')}</p>
          <p><strong>Status:</strong> <span class="status status-${sol.status}">${sol.status}</span></p>
        </div>
      </div>
    `).join('');
  } catch (error) {
    showAlert('Erro', 'Falha ao carregar solicitações.', 'error');
  }
}