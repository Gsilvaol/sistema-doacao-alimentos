function showAlert(title, message, type = 'info') {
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
    
    // Adiciona classe de tipo se necessário
    if (type === 'error') {
        alertModal.querySelector('.alert-title').style.color = '#d32f2f';
    } else if (type === 'success') {
        alertModal.querySelector('.alert-title').style.color = 'var(--primary-color)';
    }
    
    document.body.appendChild(alertModal);
    alertModal.style.display = 'flex';
    
    // Fecha o modal ao clicar no botão
    document.getElementById('alertOkButton').addEventListener('click', () => {
        document.body.removeChild(alertModal);
    });
    
    // Fecha o modal ao clicar fora
    alertModal.addEventListener('click', (e) => {
        if (e.target === alertModal) {
            document.body.removeChild(alertModal);
        }
    });
}

// Função para confirmação personalizada
async function showConfirm(title, message) {
    const confirmModal = document.createElement('div');
    confirmModal.className = 'custom-alert';
    confirmModal.innerHTML = `
        <div class="alert-content">
            <div class="alert-title">${title}</div>
            <div class="alert-message">${message}</div>
            <div class="alert-buttons">
                <button class="alert-button alert-button-primary" id="confirmYesButton">Sim</button>
                <button class="alert-button alert-button-secondary" id="confirmNoButton">Não</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(confirmModal);
    confirmModal.style.display = 'flex';
    
    return new Promise((resolve) => {
        document.getElementById('confirmYesButton').addEventListener('click', () => {
            document.body.removeChild(confirmModal);
            resolve(true);
        });
        
        document.getElementById('confirmNoButton').addEventListener('click', () => {
            document.body.removeChild(confirmModal);
            resolve(false);
        });
        
        // Fecha o modal ao clicar fora
        confirmModal.addEventListener('click', (e) => {
            if (e.target === confirmModal) {
                document.body.removeChild(confirmModal);
                resolve(false);
            }
        });
    });
}

// Função para edição de doação com modal personalizado (ADICIONADO CAMPO CATEGORIA)
async function showEditModal(doacaoAtual) {
    const editModal = document.createElement('div');
    editModal.className = 'custom-alert';
    editModal.innerHTML = `
        <div class="edit-modal-content">
            <div class="edit-modal-title">Editar Doação</div>
            <form id="editDoacaoForm">
                <div class="form-group">
                    <label for="editDescricao">Descrição:</label>
                    <input type="text" id="editDescricao" value="${doacaoAtual.descricao}" required>
                </div>
                <div class="form-group">
                    <label for="editQuantidade">Quantidade:</label>
                    <input type="number" id="editQuantidade" value="${doacaoAtual.quantidade}" required>
                </div>
                <div class="form-group">
                    <label for="editDataValidade">Data de Validade:</label>
                    <input type="date" id="editDataValidade" value="${doacaoAtual.data_validade}" required>
                </div>
                
                <div class="form-group">
                    <label for="editCategoria">Categoria:</label>
                    <select id="editCategoria" required>
                        <option value="perecivel" ${doacaoAtual.categoria === 'perecivel' ? 'selected' : ''}>Perecível</option>
                        <option value="nao-perecivel" ${doacaoAtual.categoria === 'nao-perecivel' ? 'selected' : ''}>Não Perecível</option>
                    </select>
                </div>

                <div class="alert-buttons">
                    <button type="submit" class="alert-button alert-button-primary">Salvar</button>
                    <button type="button" class="alert-button alert-button-secondary" id="editCancelButton">Cancelar</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(editModal);
    editModal.style.display = 'flex';
    
    return new Promise((resolve) => {
        document.getElementById('editCancelButton').addEventListener('click', () => {
            document.body.removeChild(editModal);
            resolve(null);
        });
        
        document.getElementById('editDoacaoForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const novaDescricao = document.getElementById('editDescricao').value;
            const novaQuantidade = document.getElementById('editQuantidade').value;
            const novaDataValidade = document.getElementById('editDataValidade').value;
            const novaCategoria = document.getElementById('editCategoria').value; 
            
            document.body.removeChild(editModal);
            resolve({
                descricao: novaDescricao,
                quantidade: novaQuantidade,
                data_validade: novaDataValidade,
                categoria: novaCategoria 
            });
        });
        
        // Fecha o modal ao clicar fora
        editModal.addEventListener('click', (e) => {
            if (e.target === editModal) {
                document.body.removeChild(editModal);
                resolve(null);
            }
        });
    });
}