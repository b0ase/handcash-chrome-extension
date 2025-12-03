class HandCashExtension {
  constructor() {
    this.authToken = null;
    this.userProfile = null;
    this.init();
  }

  async init() {
    // Load stored auth token
    const stored = await chrome.storage.local.get(['authToken', 'userProfile']);
    if (stored.authToken) {
      this.authToken = stored.authToken;
      this.userProfile = stored.userProfile;
      this.showWalletView();
      this.loadUserData();
    } else {
      this.showLoginView();
    }

    this.setupEventListeners();
  }

  setupEventListeners() {
    // Connect button
    document.getElementById('connect-btn').addEventListener('click', () => {
      this.connectWallet();
    });

    // Disconnect button
    document.getElementById('disconnect-btn').addEventListener('click', () => {
      this.disconnect();
    });

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchTab(e.target.dataset.tab);
      });
    });

    // Send payment
    document.getElementById('send-btn').addEventListener('click', () => {
      this.sendPayment();
    });

    // Copy paymail
    document.getElementById('copy-paymail').addEventListener('click', () => {
      this.copyPaymail();
    });
  }

  async connectWallet() {
    // Send message to background script to initiate OAuth flow
    chrome.runtime.sendMessage({ action: 'authenticate' }, (response) => {
      if (response.success) {
        this.authToken = response.authToken;
        this.userProfile = response.userProfile;
        chrome.storage.local.set({ 
          authToken: this.authToken,
          userProfile: this.userProfile 
        });
        this.showWalletView();
        this.loadUserData();
      } else {
        this.showMessage('Failed to connect wallet', 'error');
      }
    });
  }

  async disconnect() {
    await chrome.storage.local.remove(['authToken', 'userProfile']);
    this.authToken = null;
    this.userProfile = null;
    this.showLoginView();
  }

  showLoginView() {
    document.getElementById('login-view').classList.remove('hidden');
    document.getElementById('wallet-view').classList.add('hidden');
  }

  showWalletView() {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('wallet-view').classList.remove('hidden');
    
    if (this.userProfile) {
      document.getElementById('user-handle').textContent = `$${this.userProfile.handle}`;
      document.getElementById('user-paymail').textContent = this.userProfile.paymail;
      this.generateQRCode(this.userProfile.paymail);
    }
  }

  async loadUserData() {
    // Load balance
    chrome.runtime.sendMessage({ 
      action: 'getBalance',
      authToken: this.authToken 
    }, (response) => {
      if (response.success) {
        document.getElementById('user-balance').textContent = `$${response.balance.toFixed(2)}`;
      }
    });

    // Load transactions
    this.loadTransactions();
  }

  async loadTransactions() {
    chrome.runtime.sendMessage({ 
      action: 'getTransactions',
      authToken: this.authToken 
    }, (response) => {
      if (response.success) {
        this.displayTransactions(response.transactions);
      }
    });
  }

  displayTransactions(transactions) {
    const container = document.getElementById('transactions-list');
    
    if (transactions.length === 0) {
      container.innerHTML = '<p class="loading">No transactions yet</p>';
      return;
    }

    container.innerHTML = transactions.map(tx => `
      <div class="transaction">
        <div class="transaction-info">
          <div class="transaction-type">${tx.type}</div>
          <div class="transaction-handle">${tx.handle}</div>
          <div class="transaction-time">${this.formatTime(tx.timestamp)}</div>
        </div>
        <div class="transaction-amount ${tx.type === 'receive' ? 'received' : 'sent'}">
          ${tx.type === 'receive' ? '+' : '-'}$${tx.amount.toFixed(2)}
        </div>
      </div>
    `).join('');
  }

  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
    return date.toLocaleDateString();
  }

  switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Show/hide tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.add('hidden');
    });
    document.getElementById(`${tabName}-tab`).classList.remove('hidden');

    // Load data for specific tabs
    if (tabName === 'history') {
      this.loadTransactions();
    }
  }

  async sendPayment() {
    const recipient = document.getElementById('recipient').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const note = document.getElementById('note').value;

    if (!recipient || !amount) {
      this.showMessage('Please enter recipient and amount', 'error');
      return;
    }

    chrome.runtime.sendMessage({
      action: 'sendPayment',
      authToken: this.authToken,
      recipient,
      amount,
      note
    }, (response) => {
      if (response.success) {
        this.showMessage('Payment sent successfully!', 'success');
        document.getElementById('recipient').value = '';
        document.getElementById('amount').value = '';
        document.getElementById('note').value = '';
        this.loadUserData();
      } else {
        this.showMessage(response.error || 'Payment failed', 'error');
      }
    });
  }

  generateQRCode(paymail) {
    const canvas = document.getElementById('qr-code');
    QRCode.toCanvas(canvas, paymail, {
      width: 200,
      margin: 1,
      color: {
        dark: '#374151',
        light: '#ffffff'
      }
    });
  }

  copyPaymail() {
    const paymail = this.userProfile.paymail;
    navigator.clipboard.writeText(paymail).then(() => {
      this.showMessage('Paymail copied to clipboard!', 'success');
    });
  }

  showMessage(text, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    messageEl.classList.remove('hidden');
    
    setTimeout(() => {
      messageEl.classList.add('hidden');
    }, 3000);
  }
}

// Initialize extension when popup opens
document.addEventListener('DOMContentLoaded', () => {
  new HandCashExtension();
});