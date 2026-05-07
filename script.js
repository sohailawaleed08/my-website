class SmartQueue {
    constructor() {
        this.currentNumber = 0;
        this.waitingList = [];
        this.nextNumbers = 3;
        
        this.elements = {
            currentNumber: document.getElementById('currentNumber'),
            waitingCount: document.getElementById('waitingCount'),
            currentCustomerDisplay: document.getElementById('currentCustomerDisplay'),
            nextNumbers: document.getElementById('nextNumbers'),
            waitingList: document.getElementById('waitingList'),
            customerName: document.getElementById('customerName'),
            notificationSound: document.getElementById('notificationSound'),
            currentTime: document.getElementById('current-time'),
            currentDate: document.getElementById('current-date')
        };
        
        this.init();
    }
    
    init() {
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);
        
        // Event Listeners
        document.getElementById('nextCustomer').addEventListener('click', () => this.nextCustomer());
        document.getElementById('resetQueue').addEventListener('click', () => this.resetQueue());
        document.getElementById('addCustomer').addEventListener('click', () => this.addCustomer());
        
        // Quick buttons
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const number = e.target.dataset.number;
                this.addQuickCustomer(number);
            });
        });
        
        // Enter key for customer name
        this.elements.customerName.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addCustomer();
        });
        
        this.updateDisplay();
    }
    
    updateTime() {
        const now = new Date();
        this.elements.currentTime.textContent = now.toLocaleTimeString('ar-EG');
        this.elements.currentDate.textContent = now.toLocaleDateString('ar-EG', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    nextCustomer() {
        if (this.waitingList.length === 0) {
            this.showNotification('لا يوجد عملاء في الانتظار');
            return;
        }
        
        const nextCustomer = this.waitingList.shift();
        this.currentNumber = parseInt(nextCustomer.number);
        
        // Play notification sound
        this.playNotification();
        
        this.updateDisplay();
        this.showNotification(`العميل ${nextCustomer.number} من فضلك للخدمة`);
    }
    
    addCustomer() {
        const name = this.elements.customerName.value.trim();
        if (!name) {
            this.showNotification('يرجى إدخال اسم العميل');
            return;
        }
        
        this.waitingList.push({
            number: this.generateNumber(),
            name: name
        });
        
        this.elements.customerName.value = '';
        this.updateDisplay();
        this.showNotification(`تم إضافة ${name} للطابور`);
    }
    
    addQuickCustomer(vipNumber) {
        this.waitingList.unshift({
            number: vipNumber,
            name: `VIP ${vipNumber}`
        });
        
        this.updateDisplay();
        this.showNotification(`تم إضافة VIP ${vipNumber} للطابور`);
    }
    
    generateNumber() {
        return String(this.waitingList.length + 1).padStart(3, '0');
    }
    
    resetQueue() {
        if (confirm('هل أنت متأكد من إعادة تعيين الطابور؟')) {
            this.currentNumber = 0;
            this.waitingList = [];
            this.updateDisplay();
            this.showNotification('تم إعادة تعيين الطابور');
        }
    }
    
    updateDisplay() {
        // Current number
        this.elements.currentNumber.textContent = String(this.currentNumber).padStart(3, '0');
        this.elements.waitingCount.textContent = this.waitingList.length;
        
        // Main display
        const currentDisplay = this.elements.currentCustomerDisplay;
        currentDisplay.innerHTML = `
            <h2>${String(this.currentNumber).padStart(3, '0')}</h2>
            <p>العميل الحالي</p>
        `;
        
        // Next numbers
        this.elements.nextNumbers.innerHTML = '';
        this.waitingList.slice(0, this.nextNumbers).forEach(customer => {
            const div = document.createElement('div');
            div.className = 'next-number';
            div.textContent = customer.number;
            this.elements.nextNumbers.appendChild(div);
        });
        
        // Waiting list
        this.elements.waitingList.innerHTML = '';
        this.waitingList.forEach((customer, index) => {
            const div = document.createElement('div');
            div.className = 'waiting-item';
            div.innerHTML = `
                <span class="waiting-number">${customer.number}</span>
                <span class="waiting-name">${customer.name}</span>
                <span>${index + 1}</span>
            `;
            this.elements.waitingList.appendChild(div);
        });
    }
    
    playNotification() {
        this.elements.notificationSound.play().catch(() => {
            // Fallback: simple beep using Web Audio API
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        });
    }
    
    showNotification(message) {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            z-index: 1000;
            font-weight: 600;
            animation: slideIn 0.3s ease, slideOut 0.3s 2.7s ease forwards;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    new SmartQueue();
});

// Add CSS for toast animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(-50%) translateY(-100%); opacity: 0; }
        to { transform: translateX(-50%) translateY(0); opacity: 1; }
    }
    @keyframes slideOut {
        to { transform: translateX(-50%) translateY(-100%); opacity: 0; }
    }
`;
document.head.appendChild(style);