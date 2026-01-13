document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    const prefersDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const currentTheme = localStorage.getItem('theme');

    // Define o tema inicial baseado no localStorage ou preferência do sistema
    if (currentTheme) {
        document.body.classList.add(currentTheme);
    } else if (prefersDarkMode) {
        document.body.classList.add('dark-mode');
    }

    // Atualiza o ícone do botão com base no tema atual
    updateThemeToggleIcon();

    // Adiciona o evento de clique no botão de toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const theme = document.body.classList.contains('dark-mode') ? 'dark-mode' : 'light-mode';
            localStorage.setItem('theme', theme);
            updateThemeToggleIcon();
        });
    }

    function updateThemeToggleIcon() {
        if (themeToggle) {
            if (document.body.classList.contains('dark-mode')) {
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>'; 
            } else {
                themeToggle.innerHTML = '<i class="fas fa-moon"></i>'; 
            }
        }
    }
});