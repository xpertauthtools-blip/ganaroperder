import { Storage } from './storage.js';

export const Auth = {
    login(username, password) {
        // Special case for admin (can be predefined or registered)
        if (username === 'admin' && password === 'admin') {
            const user = { username: 'admin', isAdmin: true, lastLogin: new Date().toISOString() };
            Storage.saveUser(user);
            return user;
        }

        const users = Storage.getUsers();
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            const loggedUser = { username: user.username, isAdmin: false, lastLogin: new Date().toISOString() };
            Storage.saveUser(loggedUser);
            return loggedUser;
        }
        return null;
    },

    register(username, password) {
        if (!username || password.length < 4) return { success: false, message: 'Usuario inválido o contraseña demasiado corta' };

        const success = Storage.addUser(username, password);
        if (success) {
            return { success: true, message: 'Usuario registrado correctamente' };
        } else {
            return { success: false, message: 'El nombre de usuario ya existe' };
        }
    },

    logout() {
        Storage.clearUser();
    },

    isLoggedIn() {
        return Storage.getUser() !== null;
    },

    isAdmin() {
        const user = Storage.getUser();
        return user && user.isAdmin === true;
    }
};
