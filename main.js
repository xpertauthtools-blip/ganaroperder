import { Storage } from './storage.js';
import { Auth } from './auth.js';

const DOM = {
    authView: document.getElementById('auth-view'),
    dashboardView: document.getElementById('dashboard-view'),
    authForm: document.getElementById('auth-form'),
    welcomeMsg: document.getElementById('welcome-msg'),
    logoutBtn: document.getElementById('logout-btn'),
    timerDisplay: document.getElementById('total-worked-today'),
    currentStatus: document.getElementById('current-status'),
    dailyLogs: document.getElementById('daily-logs'),
    monthSelector: document.getElementById('month-selector'),
    stats: {
        workDay: document.getElementById('stats-work-day'),
        breakDay: document.getElementById('stats-break-day'),
        workWeek: document.getElementById('stats-work-week'),
        breakWeek: document.getElementById('stats-break-week')
    }
};

const UI = {
    showView(viewName) {
        DOM.authView.classList.add('hidden');
        DOM.dashboardView.classList.add('hidden');
        if (viewName === 'auth') DOM.authView.classList.remove('hidden');
        if (viewName === 'dashboard') DOM.dashboardView.classList.remove('hidden');
    },

    updateDashboard() {
        const user = Storage.getUser();
        if (!user) return;
        DOM.welcomeMsg.textContent = `Hola, ${user.username}`;
        this.renderDailyLogs();
        this.calculateStats();
        this.updateMonthSelector();
    },

    updateMonthSelector() {
        if (DOM.monthSelector.options.length > 0) return;
        const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
        const now = new Date();
        for (let i = 0; i < 12; i++) {
            const opt = document.createElement('option');
            opt.value = `${now.getFullYear()}-${i}`;
            opt.textContent = `${months[i]} ${now.getFullYear()}`;
            if (i === now.getMonth()) opt.selected = true;
            DOM.monthSelector.appendChild(opt);
        }
    },

    renderDailyLogs() {
        const logs = Storage.getLogsForDay(new Date());
        DOM.dailyLogs.innerHTML = logs.map(log => `
            <div class="log-item">
                <span style="color: ${this.getLogColor(log.type)}">${this.getLogLabel(log.type)}</span>
                <span>${new Date(log.timestamp).toLocaleTimeString()}</span>
            </div>
        `).join('') || '<div style="text-align:center;color:gray;padding:10px;">Sin registros hoy</div>';

        const lastLog = logs[logs.length - 1];
        DOM.currentStatus.textContent = lastLog ? this.getStatusLabel(lastLog.type) : 'Fuera de turno';
    },

    getLogLabel(type) {
        const labels = { 'in': 'Entrada', 'out': 'Salida', 'breakfast': 'Desayuno', 'snack': 'Merienda' };
        return labels[type] || type;
    },

    getLogColor(type) {
        const colors = { 'in': '#00ff88', 'out': '#ff4d4d', 'breakfast': '#ffcc00', 'snack': '#ffcc00' };
        return colors[type] || 'white';
    },

    getStatusLabel(type) {
        if (type === 'in') return 'Trabajando';
        if (type === 'out') return 'Fuera de turno';
        return `En pausa (${this.getLogLabel(type)})`;
    },

    calculateStats() {
        const todayLogs = Storage.getLogsForDay(new Date());
        const { work, rest } = this.calculateTime(todayLogs);
        DOM.stats.workDay.textContent = this.formatDuration(work);
        DOM.stats.breakDay.textContent = this.formatDuration(rest);

        const weekLogs = Storage.getLogsForWeek(new Date());
        const weekStats = this.calculateTime(weekLogs);
        DOM.stats.workWeek.textContent = this.formatDuration(weekStats.work);
        DOM.stats.breakWeek.textContent = this.formatDuration(weekStats.rest);
    },

    calculateTime(logs) {
        let work = 0;
        let rest = 0;
        if (logs.length < 1) return { work, rest };

        for (let i = 0; i < logs.length; i++) {
            const current = logs[i];
            const next = logs[i + 1];
            const startTime = new Date(current.timestamp).getTime();
            let endTime;

            if (next) {
                endTime = new Date(next.timestamp).getTime();
            } else {
                // If it's today, count up to now. If it's a past day, end at start (0 duration) or 23:59:59?
                // Let's assume shift ends on 'out'. If last log is not 'out' and it's today, keep counting.
                if (current.type !== 'out' && new Date(current.timestamp).toDateString() === new Date().toDateString()) {
                    endTime = Date.now();
                } else {
                    endTime = startTime;
                }
            }

            const duration = endTime - startTime;
            if (current.type === 'in') work += duration;
            else if (current.type === 'breakfast' || current.type === 'snack') rest += duration;
        }
        return { work, rest };
    },

    formatDuration(ms) {
        const hours = Math.floor(ms / 3600000);
        const mins = Math.floor((ms % 3600000) / 60000);
        return `${hours}h ${mins}m`;
    },

    generateMonthlyReport() {
        const [year, month] = DOM.monthSelector.value.split('-').map(Number);
        const logs = Storage.getLogsForMonth(year, month);
        const modal = document.getElementById('report-modal');
        const content = document.getElementById('report-content');

        if (logs.length === 0) {
            content.innerHTML = `<h3 class="glow-text">No hay registros</h3><p>No se encontraron datos para este periodo.</p>`;
        } else {
            const { work, rest } = this.calculateTime(logs);
            content.innerHTML = `
                <h3 class="glow-text">Resumen Mensual</h3>
                <div class="summary-stats" style="margin: 20px 0; border: 1px solid rgba(255,255,255,0.1); border-radius:12px; padding:15px; background:rgba(255,255,255,0.02)">
                    <div class="stat">
                        <span class="label">Trabajo Total</span>
                        <span class="value" style="color:#00ff88">${this.formatDuration(work)}</span>
                    </div>
                    <div class="stat">
                        <span class="label">Descanso Total</span>
                        <span class="value" style="color:#ffcc00">${this.formatDuration(rest)}</span>
                    </div>
                </div>
                <div class="log-grid" style="display: grid; gap: 8px; margin-top:20px;">
                    ${this.groupLogsByDay(logs)}
                </div>
            `;
        }
        modal.classList.remove('hidden');
    },

    groupLogsByDay(logs) {
        const days = {};
        logs.forEach(log => {
            const d = new Date(log.timestamp).toLocaleDateString();
            if (!days[d]) days[d] = [];
            days[d].push(log);
        });
        return Object.entries(days).sort((a, b) => new Date(b[0]) - new Date(a[0])).map(([day, dayLogs]) => {
            const { work, rest } = this.calculateTime(dayLogs);
            return `
                <div class="log-item" style="display:flex; justify-content:space-between; padding: 12px; background:rgba(255,255,255,0.03); border-radius:8px;">
                    <span style="font-weight:600;">${day}</span>
                    <span style="font-size:0.9rem;">${this.formatDuration(work)} | ${this.formatDuration(rest)}</span>
                </div>
            `;
        }).join('');
    }
};

// Event Listeners
DOM.authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = Auth.login(document.getElementById('username').value, document.getElementById('password').value);
    if (user) { UI.showView('dashboard'); UI.updateDashboard(); }
});

DOM.logoutBtn.addEventListener('click', () => {
    Auth.logout();
    UI.showView('auth');
});

document.getElementById('btn-generate-report').addEventListener('click', () => UI.generateMonthlyReport());
document.querySelector('.close-modal').addEventListener('click', () => document.getElementById('report-modal').classList.add('hidden'));

document.querySelectorAll('.action-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const type = btn.id.split('-')[1];
        let logType = (type === 'check') ? (btn.id.includes('in') ? 'in' : 'out') : type;
        Storage.addLog(logType);
        UI.updateDashboard();
    });
});

// Real-time update
setInterval(() => { if (Auth.isLoggedIn()) UI.calculateStats(); }, 30000);

// Init
if (Auth.isLoggedIn()) { UI.showView('dashboard'); UI.updateDashboard(); }
else { UI.showView('auth'); }
