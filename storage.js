export const Storage = {
    KEYS: {
        USER: 'gp_user',
        LOGS: 'gp_logs'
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

    getLogs() {
        const logs = localStorage.getItem(this.KEYS.LOGS);
        return logs ? JSON.parse(logs) : [];
    },

    saveLogs(logs) {
        localStorage.setItem(this.KEYS.LOGS, JSON.stringify(logs));
    },

    addLog(type, timestamp = new Date().toISOString()) {
        const logs = this.getLogs();
        const newLog = {
            id: crypto.randomUUID(),
            type, // 'in', 'out', 'breakfast', 'snack'
            timestamp
        };
        logs.push(newLog);
        this.saveLogs(logs);
        return newLog;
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
