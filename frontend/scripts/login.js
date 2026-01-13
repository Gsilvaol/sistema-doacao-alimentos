document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  
  // Função showAlert (para garantir que esteja sempre disponível para este script)
  function showAlert(title, message, type = 'info', callback = null) {
      const alertModal = document.createElement('div');
      alertModal.className = 'custom-alert';
      alertModal.innerHTML = `
          <div class="alert-content">
              <div class="alert-title">${title}</div>
              <div class="alert-message">${message}</div>
              <div class="alert-buttons">
                  <button class="alert-button alert-button-primary" id="alertOkButton">OK</button>
              </div>
          </div>
      `;
      
      if (!document.querySelector('style#dynamic-alert-styles')) {
          const style = document.createElement('style');
          style.id = 'dynamic-alert-styles';
          style.textContent = `
              .custom-alert {
                  position: fixed;
                  top: 0;
                  left: 0;
                  width: 100%;
                  height: 100%;
                  background-color: rgba(0, 0, 0, 0.5);
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  z-index: 1000;
              }
              .alert-content {
                  background-color: white;
                  padding: 25px;
                  border-radius: 10px;
                  max-width: 400px;
                  width: 90%;
                  text-align: center;
                  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
              }
              .alert-title {
                  font-size: 20px;
                  font-weight: 600;
                  margin-bottom: 15px;
                  color: var(--primary-color);
              }
              .alert-message {
                  margin-bottom: 20px;
                  color: #333;
                  line-height: 1.5;
              }
              .alert-buttons {
                  display: flex;
                  justify-content: center;
                  gap: 10px;
              }
              .alert-button {
                  padding: 10px 20px;
                  border: none;
                  border-radius: 5px;
                  cursor: pointer;
                  font-weight: 500;
                  transition: all 0.2s;
              }
              .alert-button-primary {
                  background-color: var(--primary-color);
                  color: white;
              }
              .alert-button-primary:hover {
                  background-color: var(--secondary-color);
                  transform: translateY(-2px);
              }
              .alert-title[style*="color: rgb(211, 47, 47)"] {
                color: #d32f2f !important;
              }
              .alert-title[style*="color: var(--primary-color)"] {
                color: var(--primary-color) !important;
              }
          `;
          document.head.appendChild(style);
      }
      
      document.body.appendChild(alertModal);
      alertModal.style.display = 'flex';
      
      document.getElementById('alertOkButton').addEventListener('click', () => {
          document.body.removeChild(alertModal);
          if (callback) callback();
      });
      
      alertModal.addEventListener('click', (e) => {
          if (e.target === alertModal) {
              document.body.removeChild(alertModal);
              if (callback) callback();
          }
      });
  }

  // Verifica se já está logado e redireciona para a página correta
  const token = localStorage.getItem('token');
  if (token) {
      try {
          const payloadBase64 = token.split('.')[1];
          const decodedPayload = JSON.parse(atob(payloadBase64));
          const userType = decodedPayload.tipo; // LÊ O TIPO DO TOKEN

          if (userType === 'instituicao') {
              window.location.href = 'instituicoes.html';
          } else if (userType === 'admin') {
              window.location.href = 'admin.html';
          } else { // Padrão para 'doador'
              window.location.href = 'dashboard.html';
          }
          return;
      } catch (e) {
          console.error("Erro ao decodificar token do localStorage:", e);
          localStorage.removeItem('token');
      }
  }

  loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value;
      const senha = document.getElementById('senha').value;
      
      // Validação básica do formulário
      if (!email || !senha) {
          showAlert('Atenção', 'Por favor, preencha todos os campos.', 'error');
          return;
      }

      if (!email.includes('@') || !email.includes('.')) {
          showAlert('Atenção', 'Por favor, insira um e-mail válido.', 'error');
          return;
      }
      
      try {
          const response = await fetch('http://localhost:5000/api/login', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify({ email, senha })
          });
          
          const data = await response.json(); // Data agora inclui o tipo
          
          if (!response.ok) {
              throw new Error(data.mensagem || 'Erro ao fazer login');
          }
          
          // Armazena o token no localStorage
          localStorage.setItem('token', data.token);
          
          // Redireciona o usuário com base no tipo retornado pelo backend
          const userType = data.tipo; // PEGA O TIPO DA RESPOSTA DO BACKEND
          showAlert('Sucesso', 'Login realizado com sucesso!', 'success', () => {
              if (userType === 'instituicao') {
                  window.location.href = 'instituicoes.html';
              } else if (userType === 'admin') {
                  window.location.href = 'admin.html';
              } else { // Padrão para 'doador'
                  window.location.href = 'dashboard.html';
              }
          });
          
      } catch (error) {
          console.error('Erro no login:', error);
          showAlert('Erro', error.message || 'Erro ao fazer login', 'error');
      }
  });
});