export const Storage = {
    KEYS: {
        USER: 'gp_user',
        LOGS: 'gp_logs',
        USERS_LIST: 'gp_users_list',
        GLOBAL_LOGS: 'gp_all_logs'
    },

    saveUser(user) {
        localStorage.setItem(this.KEYS.USER, JSON.stringify(user));
    },

    getUser() {
        const user = localStorage.getItem(this.KEYS.USER);
        return user ? JSON.parse(user) : null;
    },

    clearUser() {
        localStorage.removeItem(this.KEYS.USER);
    },

    // User Management
    getUsers() {
        const users = localStorage.getItem(this.KEYS.USERS_LIST);
        return users ? JSON.parse(users) : [];
    },

    saveUsers(users) {
        localStorage.setItem(this.KEYS.USERS_LIST, JSON.stringify(users));
    },

    addUser(username, password) {
        const users = this.getUsers();
        if (users.find(u => u.username === username)) return false;
        users.push({ username, password, registeredAt: new Date().toISOString() });
        this.saveUsers(users);
        return true;
    },

    // Log Management
    getLogs() {
        const logs = localStorage.getItem(this.KEYS.LOGS);
        return logs ? JSON.parse(logs) : [];
    },

    saveLogs(logs) {
        localStorage.setItem(this.KEYS.LOGS, JSON.stringify(logs));
    },

    getAllLogs() {
        const logs = localStorage.getItem(this.KEYS.GLOBAL_LOGS);
        return logs ? JSON.parse(logs) : [];
    },

    saveAllLogs(logs) {
        localStorage.setItem(this.KEYS.GLOBAL_LOGS, JSON.stringify(logs));
    },

    addLog(type, coords = null, timestamp = new Date().toISOString()) {
        const user = this.getUser();
        if (!user) return null;

        const newLog = {
            id: crypto.randomUUID(),
            username: user.username,
            type, // 'in', 'out', 'breakfast', 'snack'
            timestamp,
            location: coords ? { lat: coords.latitude, lng: coords.longitude } : null
        };

        // Save to user logs
        const logs = this.getLogs();
        logs.push(newLog);
        this.saveLogs(logs);

        // Save to global logs for admin
        const allLogs = this.getAllLogs();
        allLogs.push(newLog);
        this.saveAllLogs(allLogs);

        return newLog;
    },

    // Admin View Aggregate
    getLatestStatusForAllUsers() {
        const users = this.getUsers().filter(u => u.username !== 'admin');
        const allLogs = this.getAllLogs();
        
        return users.map(user => {
            const userLogs = allLogs.filter(l => l.username === user.username)
                                   .sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
            return {
                username: user.username,
                lastStatus: userLogs[0] ? userLogs[0].type : 'none',
                lastUpdate: userLogs[0] ? userLogs[0].timestamp : null,
                lastLocation: userLogs[0] ? userLogs[0].location : null
            };
        });
    },

    getLogsForDay(date) {
        const dayStr = new Date(date).toDateString();
        return this.getLogs().filter(log => new Date(log.timestamp).toDateString() === dayStr);
    },

    getLogsForWeek(date) {
        const curr = new Date(date);
        const first = curr.getDate() - curr.getDay(); // Sunday
        const last = first + 6;
        
        const firstDay = new Date(curr.setDate(first)).setHours(0,0,0,0);
        const lastDay = new Date(curr.setDate(last)).setHours(23,59,59,999);
        
        return this.getLogs().filter(log => {
            const time = new Date(log.timestamp).getTime();
            return time >= firstDay && time <= lastDay;
        });
    },

    getLogsForMonth(year, month) {
        return this.getLogs().filter(log => {
            const d = new Date(log.timestamp);
            return d.getFullYear() === year && d.getMonth() === month;
        });
    }
};
