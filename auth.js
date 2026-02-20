import { Storage } from './storage.js';

export const Auth = {
    login(username, password) {
        // Simple mock auth
        if (username && password.length >= 4) {
            const user = { username, lastLogin: new Date().toISOString() };
            Storage.saveUser(user);
            return user;
        }
        return null;
    },

    logout() {
        Storage.clearUser();
    },

    isLoggedIn() {
        return Storage.getUser() !== null;
    }
};
