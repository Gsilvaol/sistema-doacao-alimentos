document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (!token) window.location.href = 'login.html';

  // Logout - ADICIONADO
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  });

  try {
    // Busca dados do backend
    const response = await fetch('http://localhost:5000/api/admin/relatorios', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();

    // Atualiza os cards
    document.getElementById('totalDoacoes').textContent = data.totalDoacoes;
    document.getElementById('totalUsuarios').textContent = data.totalUsuarios;
    document.getElementById('doacoesPendentes').textContent = 
      data.doacoesPorStatus.find(item => item.status === 'pendente')?.count || 0;

    // Cria gráfico
    new Chart(document.getElementById('graficoStatus'), {
      type: 'doughnut',
      data: {
        labels: data.doacoesPorStatus.map(item => item.status),
        datasets: [{
          data: data.doacoesPorStatus.map(item => item.count),
          backgroundColor: ['#2f855a', '#e53e3e', '#dd6b20']
        }]
      }
    });

  } catch (error) {
    showAlert('Erro', 'Não foi possível carregar os relatórios.', 'error');
  }
});