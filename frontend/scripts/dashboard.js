document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (!token) {
      window.location.href = 'login.html';
      return;
  }

  // Exibir informações do usuário
  try {
      const userResponse = await fetch('http://localhost:5000/api/perfil', {
          headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!userResponse.ok) {
          const errorData = await userResponse.json();
          throw new Error(errorData.mensagem || 'Erro ao carregar perfil do usuário');
      }

      const userData = await userResponse.json();
      document.querySelector('.username').textContent = `Olá, ${userData.nome}`;
      
      // Atualizar cards de resumo com dados reais (se disponíveis)
      // Esta parte ainda está estática no HTML, será atualizada com dados do backend no futuro
      // if (userData.totalDoacoes) {
      //     document.querySelector('.card-value').textContent = userData.totalDoacoes;
      // }
  } catch (error) {
      console.error(error);
      showAlert('Erro', error.message, 'error');
  }

  // Listar doações recentes
  await carregarDoacoes();

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
      localStorage.removeItem('token');
      window.location.href = 'login.html';
  });

  // Cadastrar nova doação
  document.getElementById('cadastroDoacaoForm').addEventListener('submit', async (e) => {
      e.preventDefault();

      const token = localStorage.getItem('token');
      const descricao = document.getElementById('descricao').value;
      const quantidade = document.getElementById('quantidade').value;
      const dataValidade = document.getElementById('dataValidade').value;
      const categoria = document.getElementById('categoria').value; // PEGA A CATEGORIA

      // Validação simples
      if (!descricao || !quantidade || !dataValidade || !categoria) { // Inclui categoria na validação
          showAlert('Atenção', 'Todos os campos são obrigatórios!', 'error');
          return;
      }

      try {
          const response = await fetch('http://localhost:5000/api/doacoes', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({ descricao, quantidade, data_validade: dataValidade, categoria }), // ENVIA A CATEGORIA
          });

          if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.mensagem || 'Erro ao cadastrar doação');
          }

          const data = await response.json();
          showAlert('Sucesso', 'Doação cadastrada com sucesso!', 'success');
          document.getElementById('cadastroDoacaoForm').reset();
          await carregarDoacoes(); // Recarrega a lista de doações
      } catch (error) {
          showAlert('Erro', error.message, 'error');
      }
  });
});

// Função para formatar o status com ícones (se aplicável, para o futuro)
function formatarStatus(status) {
  const statusMap = {
    'pendente': '🟡 Pendente',
    'recebido': '🟢 Recebido',
    'cancelado': '🔴 Cancelado',
    'entregue': '📦 Entregue'
  };
  return statusMap[status] || status;
}

async function carregarDoacoes() {
  const token = localStorage.getItem('token');
  try {
      const doacoesResponse = await fetch('http://localhost:5000/api/doacoes', {
          headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!doacoesResponse.ok) {
          const errorData = await doacoesResponse.json();
          throw new Error(errorData.mensagem || 'Erro ao carregar doações');
      }

      const doacoes = await doacoesResponse.json();
      const doacoesList = document.getElementById('doacoesList');
      
      if (doacoes.length === 0) {
          doacoesList.innerHTML = '<p class="no-donations">Nenhuma doação cadastrada ainda.</p>';
          return;
      }
      
      // ATENÇÃO A ESTA SEÇÃO! CORREÇÃO DA INTERPOLAÇÃO E ESTRUTURA DO CARD
      doacoesList.innerHTML = doacoes.map(doacao => `
          <div class="doacao-card">
              <h3>${doacao.descricao}</h3>
              <div class="doacao-info">
                  <p><strong>Quantidade:</strong> ${doacao.quantidade}</p>
                  <p><strong>Validade:</strong> ${new Date(doacao.data_validade).toLocaleDateString('pt-BR')}</p>
                  <p><strong>Categoria:</strong> ${doacao.categoria}</p>
              </div>
              <div class="doacao-actions">
                  <button onclick="editarDoacao(${doacao.id}, '${doacao.descricao}', ${doacao.quantidade}, '${doacao.data_validade}', '${doacao.categoria}')">Editar</button>
                  <button onclick="excluirDoacao(${doacao.id})">Excluir</button>
              </div>
          </div>
      `).join(''); // Use crases (`) para template literals e a estrutura HTML correta
  } catch (error) {
      showAlert('Erro', error.message, 'error');
  }
}

// ATENÇÃO A ESTA FUNÇÃO! PRECISA RECEBER E ENVIAR A CATEGORIA
async function editarDoacao(id, descricaoAtual, quantidadeAtual, dataValidadeAtual, categoriaAtual) {
  const token = localStorage.getItem('token');
  
  const result = await showEditModal({
      descricao: descricaoAtual,
      quantidade: quantidadeAtual,
      data_validade: dataValidadeAtual,
      categoria: categoriaAtual // PASSA A CATEGORIA ATUAL PARA O MODAL DE EDIÇÃO
  });
  
  if (!result) return; // Usuário cancelou
  
  const { descricao, quantidade, data_validade, categoria } = result; // PEGA A CATEGORIA DO RESULTADO DO MODAL
  
  try {
      const response = await fetch(`http://localhost:5000/api/doacoes/${id}`, {
          method: 'PUT',
          headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
              descricao,
              quantidade,
              data_validade,
              categoria // ENVIA A CATEGORIA NO PUT REQUEST
          }),
      });

      if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.mensagem || 'Erro ao editar doação');
      }

      showAlert('Sucesso', 'Doação editada com sucesso!', 'success');
      await carregarDoacoes();
  } catch (error) {
      showAlert('Erro', error.message, 'error');
  }
}

async function excluirDoacao(id) {
  const token = localStorage.getItem('token');
  const confirmacao = await showConfirm('Confirmar Exclusão', 'Tem certeza que deseja excluir esta doação?');

  if (confirmacao) {
      try {
          const response = await fetch(`http://localhost:5000/api/doacoes/${id}`, {
              method: 'DELETE',
              headers: { 'Authorization': `Bearer ${token}` },
          });

          if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.mensagem || 'Erro ao excluir doação');
          }

          showAlert('Sucesso', 'Doação excluída com sucesso!', 'success');
          await carregarDoacoes();
      } catch (error) {
          showAlert('Erro', error.message, 'error');
      }
  }
}