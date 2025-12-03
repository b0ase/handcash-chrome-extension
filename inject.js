// Injected script - provides HandCash API to web pages
// This script runs in the main world context of web pages

(function() {
  'use strict';

  // HandCash Provider API
  class HandCashProvider {
    constructor() {
      this.isHandCash = true;
      this.isConnected = false;
      this.profile = null;
      this._requestId = 0;
      this._pendingRequests = new Map();

      // Listen for responses from content script
      window.addEventListener('message', (event) => {
        if (event.source !== window) return;

        if (event.data.type && event.data.type.endsWith('_RESPONSE')) {
          const request = this._pendingRequests.get(event.data.id);
          if (request) {
            this._pendingRequests.delete(event.data.id);
            if (event.data.error) {
              request.reject(new Error(event.data.error));
            } else {
              request.resolve(event.data.data);
            }
          }
        }
      });

      // Auto-check connection status
      this._checkConnection();
    }

    async _checkConnection() {
      try {
        const profile = await this._sendMessage('HANDCASH_GET_PROFILE');
        if (profile) {
          this.isConnected = true;
          this.profile = profile;
          this._emitEvent('connect', profile);
        }
      } catch (error) {
        // Not connected
      }
    }

    _sendMessage(type, data) {
      return new Promise((resolve, reject) => {
        const id = ++this._requestId;
        this._pendingRequests.set(id, { resolve, reject });

        window.postMessage({
          type,
          id,
          data
        }, '*');

        // Timeout after 30 seconds
        setTimeout(() => {
          if (this._pendingRequests.has(id)) {
            this._pendingRequests.delete(id);
            reject(new Error('Request timeout'));
          }
        }, 30000);
      });
    }

    _emitEvent(eventName, data) {
      window.dispatchEvent(new CustomEvent(`handcash:${eventName}`, {
        detail: data
      }));
    }

    // Connect wallet
    async connect() {
      try {
        const response = await this._sendMessage('HANDCASH_CONNECT');
        if (response.success) {
          this.isConnected = true;
          this.profile = response.userProfile;
          this._emitEvent('connect', this.profile);
          return this.profile;
        } else {
          throw new Error(response.error || 'Connection failed');
        }
      } catch (error) {
        this._emitEvent('error', { message: error.message });
        throw error;
      }
    }

    // Disconnect wallet
    disconnect() {
      this.isConnected = false;
      this.profile = null;
      this._emitEvent('disconnect');
    }

    // Get user profile
    async getProfile() {
      if (!this.isConnected) {
        throw new Error('Wallet not connected');
      }
      return this.profile;
    }

    // Get balance
    async getBalance() {
      if (!this.isConnected) {
        throw new Error('Wallet not connected');
      }

      try {
        const response = await this._sendMessage('HANDCASH_GET_BALANCE');
        if (response.success) {
          return response.balance;
        } else {
          throw new Error(response.error || 'Failed to get balance');
        }
      } catch (error) {
        this._emitEvent('error', { message: error.message });
        throw error;
      }
    }

    // Send payment
    async pay(options) {
      if (!this.isConnected) {
        throw new Error('Wallet not connected');
      }

      if (!options.to || !options.amount) {
        throw new Error('Missing required parameters: to, amount');
      }

      try {
        const response = await this._sendMessage('HANDCASH_SEND_PAYMENT', {
          recipient: options.to,
          amount: options.amount,
          note: options.description || ''
        });

        if (response.success) {
          this._emitEvent('payment', {
            transactionId: response.transactionId,
            recipient: options.to,
            amount: options.amount
          });
          return response.transactionId;
        } else {
          throw new Error(response.error || 'Payment failed');
        }
      } catch (error) {
        this._emitEvent('error', { message: error.message });
        throw error;
      }
    }

    // Sign data
    async signData(data) {
      if (!this.isConnected) {
        throw new Error('Wallet not connected');
      }

      try {
        const response = await this._sendMessage('HANDCASH_SIGN_DATA', data);
        if (response.success) {
          return response.signature;
        } else {
          throw new Error(response.error || 'Signing failed');
        }
      } catch (error) {
        this._emitEvent('error', { message: error.message });
        throw error;
      }
    }

    // Request permissions (for compatibility)
    async requestPermissions(permissions) {
      // HandCash handles permissions during OAuth flow
      return this.connect();
    }
  }

  // Create and expose the provider
  const handcash = new HandCashProvider();

  // Expose to window
  window.handcash = handcash;

  // Also expose as web3 provider for compatibility
  if (!window.web3) {
    window.web3 = {};
  }
  window.web3.handcash = handcash;

  // Emit ready event
  window.dispatchEvent(new Event('handcash:ready'));

  console.log('HandCash provider injected');
})();