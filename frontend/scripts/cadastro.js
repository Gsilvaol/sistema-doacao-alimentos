document.addEventListener('DOMContentLoaded', () => {
  const cadastroForm = document.getElementById('cadastroForm');
  
  // Máscara para telefone
  const telefoneInput = document.getElementById('telefone');
  telefoneInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 0) {
          value = `(${value.substring(0, 2)}) ${value.substring(2, 7)}-${value.substring(7, 11)}`;
      }
      e.target.value = value;
  });

  cadastroForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Coletar dados do formulário
      const usuario = {
          nome: document.getElementById('nome').value.trim(),
          email: document.getElementById('email').value.trim(),
          telefone: document.getElementById('telefone').value.replace(/\D/g, ''),
          endereco: document.getElementById('endereco').value.trim(),
          tipo: document.getElementById('tipo').value,
          senha: document.getElementById('senha').value
      };

      // Validações
      if (!usuario.nome || !usuario.email || !usuario.telefone || 
          !usuario.endereco || !usuario.tipo || !usuario.senha) {
          showAlert('Atenção', 'Todos os campos são obrigatórios!', 'error');
          return;
      }

      if (!usuario.email.includes('@') || !usuario.email.includes('.')) {
          showAlert('Atenção', 'Por favor, insira um e-mail válido.', 'error');
          return;
      }

      if (usuario.telefone.length < 11) {
          showAlert('Atenção', 'Por favor, insira um telefone válido com DDD.', 'error');
          return;
      }

      if (usuario.senha.length < 6) {
          showAlert('Atenção', 'A senha deve ter pelo menos 6 caracteres.', 'error');
          return;
      }

      try {
          const response = await fetch('http://localhost:5000/api/cadastrar', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(usuario)
          });

          const data = await response.json();
          
          if (!response.ok) {
              throw new Error(data.mensagem || 'Erro ao cadastrar usuário');
          }

          showAlert('Sucesso', 'Cadastro realizado com sucesso!', 'success', () => {
              window.location.href = 'login.html';
          });
          
      } catch (error) {
          console.error('Erro no cadastro:', error);
          showAlert('Erro', error.message || 'Erro ao cadastrar usuário', 'error');
      }
  });

  // Função showAlert (caso modals.js não esteja carregado)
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
      
      // Estilização dinâmica se o CSS não estiver carregado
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
          `;
          document.head.appendChild(style);
      }
      
      document.body.appendChild(alertModal);
      
      document.getElementById('alertOkButton').addEventListener('click', () => {
          document.body.removeChild(alertModal);
          if (callback) callback();
      });
      
      // Fecha ao clicar fora
      alertModal.addEventListener('click', (e) => {
          if (e.target === alertModal) {
              document.body.removeChild(alertModal);
              if (callback) callback();
          }
      });
  }
});