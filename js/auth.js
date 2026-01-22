

class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.usersKey = 'marketing_agency_users';
        this.currentUserKey = 'marketing_agency_current_user';
        this.requestsKey = 'marketing_agency_requests';
        this.init();
    }
    
    init() {
        const userJson = localStorage.getItem(this.currentUserKey);
        if (userJson) {
            this.currentUser = JSON.parse(userJson);
            this.updateUI();
        }
        
        this.initDefaultUsers();
    }
    
    initDefaultUsers() {
        const users = this.getUsers();
        
        const adminExists = users.some(user => user.username === 'admin');
        
        if (!adminExists) {
            const defaultUsers = [
                {
                    id: 1,
                    username: 'admin',
                    password: 'cot_admin456',
                    email: 'admin@inside360.ru',
                    name: 'Администратор',
                    role: 'admin',
                    registrationDate: new Date().toISOString()
                },
                {
                    id: 2,
                    username: 'demo',
                    password: 'demo123',
                    email: 'demo@example.com',
                    name: 'Демо Пользователь',
                    role: 'user',
                    registrationDate: new Date().toISOString()
                }
            ];
            
            localStorage.setItem(this.usersKey, JSON.stringify(defaultUsers));
        }
    }
    
    getUsers() {
        const usersJson = localStorage.getItem(this.usersKey);
        return usersJson ? JSON.parse(usersJson) : [];
    }
    
    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    }
    
    register(username, password, email, name) {
        const users = this.getUsers();
        
        if (users.some(user => user.username === username)) {
            return { success: false, message: 'Пользователь с таким логином уже существует' };
        }
        
        if (users.some(user => user.email === email)) {
            return { success: false, message: 'Пользователь с таким email уже существует' };
        }
        
        // Create new user
        const newUser = {
            id: Date.now(),
            username,
            password, 
            email,
            name,
            role: 'user',
            registrationDate: new Date().toISOString()
        };
        
        users.push(newUser);
        this.saveUsers(users);
        
        this.login(username, password);
        
        return { success: true, message: 'Регистрация успешна!' };
    }
    
    login(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem(this.currentUserKey, JSON.stringify(user));
            this.updateUI();
            return { success: true, message: 'Вход выполнен успешно' };
        }
        
        return { success: false, message: 'Неверный логин или пароль' };
    }
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem(this.currentUserKey);
        this.updateUI();
        return { success: true, message: 'Выход выполнен' };
    }
    
    updateUI() {
        const authNav = document.getElementById('authNav');
        const loginLink = document.getElementById('loginLink');
        
        if (authNav && loginLink) {
            if (this.currentUser) {
                if (this.currentUser.role === 'admin') {
                    authNav.innerHTML = `
                        <li class="nav-item dropdown">
                            <a href="#" class="nav-link" id="userMenu">
                                <i class="fas fa-user-shield"></i> ${this.currentUser.name}
                            </a>
                            <div class="dropdown-menu">
                                <a href="profile.html" class="dropdown-item">Личный кабинет</a>
                                <a href="admin.html" class="dropdown-item">Админ-панель</a>
                                <div class="dropdown-divider"></div>
                                <a href="#" id="logoutBtn" class="dropdown-item">Выход</a>
                            </div>
                        </li>
                    `;
                } else {
                    authNav.innerHTML = `
                        <li class="nav-item dropdown">
                            <a href="#" class="nav-link" id="userMenu">
                                <i class="fas fa-user"></i> ${this.currentUser.name}
                            </a>
                            <div class="dropdown-menu">
                                <a href="profile.html" class="dropdown-item">Личный кабинет</a>
                                <a href="new-request.html" class="dropdown-item">Новая заявка</a>
                                <div class="dropdown-divider"></div>
                                <a href="#" id="logoutBtn" class="dropdown-item">Выход</a>
                            </div>
                        </li>
                    `;
                }
                
                const logoutBtn = document.getElementById('logoutBtn');
                if (logoutBtn) {
                    logoutBtn.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.logout();
                        window.location.href = 'index.html';
                    });
                }
                
                const userMenu = document.getElementById('userMenu');
                if (userMenu) {
                    userMenu.addEventListener('click', (e) => {
                        e.preventDefault();
                        const dropdown = userMenu.nextElementSibling;
                        dropdown.classList.toggle('show');
                    });
                    
                    document.addEventListener('click', (e) => {
                        if (!authNav.contains(e.target)) {
                            const dropdowns = document.querySelectorAll('.dropdown-menu');
                            dropdowns.forEach(dropdown => {
                                dropdown.classList.remove('show');
                            });
                        }
                    });
                }
            } else {
                authNav.innerHTML = '<a href="login.html" class="nav-link" id="loginLink">Вход</a>';
            }
        }
        
        if (this.currentUser && this.currentUser.role === 'admin') {
            const navMenu = document.getElementById('navMenu');
            if (navMenu) {
                const adminLinkExists = Array.from(navMenu.children).some(
                    li => li.querySelector('a[href="admin.html"]')
                );
                
                if (!adminLinkExists) {
                    const adminLi = document.createElement('li');
                    adminLi.innerHTML = '<a href="admin.html" class="nav-link">Админ-панель</a>';
                    navMenu.appendChild(adminLi);
                }
            }
        }
    }
    
    getCurrentUser() {
        return this.currentUser;
    }
    
    getUserRequests(userId) {
        const requests = JSON.parse(localStorage.getItem(this.requestsKey)) || [];
        if (this.currentUser.role === 'admin') {
            return requests;
        }
        return requests.filter(request => request.userId === userId);
    }
    
    createRequest(requestData) {
        const requests = JSON.parse(localStorage.getItem(this.requestsKey)) || [];
        
        const newRequest = {
            id: Date.now(),
            ...requestData,
            userId: this.currentUser.id,
            userName: this.currentUser.name,
            status: 'new',
            date: new Date().toISOString()
        };
        
        requests.push(newRequest);
        localStorage.setItem(this.requestsKey, JSON.stringify(requests));
        
        return newRequest;
    }
    
    updateRequestStatus(requestId, newStatus) {
        const requests = JSON.parse(localStorage.getItem(this.requestsKey)) || [];
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            requests[requestIndex].status = newStatus;
            localStorage.setItem(this.requestsKey, JSON.stringify(requests));
            return true;
        }
        
        return false;
    }
    
    getAllRequests() {
        return JSON.parse(localStorage.getItem(this.requestsKey)) || [];
    }
    
    getAllUsers() {
        return this.getUsers();
    }
}

const auth = new AuthSystem();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = auth;
} else {
    window.auth = auth;
}