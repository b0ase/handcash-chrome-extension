// Content script - bridges web pages with the extension
// This script runs in the context of web pages

// Listen for messages from injected script
window.addEventListener('message', async (event) => {
  // Only accept messages from the same window
  if (event.source !== window) return;

  if (event.data.type && event.data.type.startsWith('HANDCASH_')) {
    handleHandCashMessage(event.data);
  }
});

// Handle HandCash provider messages
async function handleHandCashMessage(message) {
  switch (message.type) {
    case 'HANDCASH_CONNECT':
      // Request wallet connection
      chrome.runtime.sendMessage({ action: 'authenticate' }, (response) => {
        window.postMessage({
          type: 'HANDCASH_CONNECT_RESPONSE',
          id: message.id,
          data: response
        }, '*');
      });
      break;

    case 'HANDCASH_GET_PROFILE':
      // Get user profile
      chrome.storage.local.get(['userProfile'], (result) => {
        window.postMessage({
          type: 'HANDCASH_PROFILE_RESPONSE',
          id: message.id,
          data: result.userProfile
        }, '*');
      });
      break;

    case 'HANDCASH_SEND_PAYMENT':
      // Send payment request
      chrome.storage.local.get(['authToken'], (result) => {
        if (!result.authToken) {
          window.postMessage({
            type: 'HANDCASH_PAYMENT_RESPONSE',
            id: message.id,
            error: 'Not authenticated'
          }, '*');
          return;
        }

        chrome.runtime.sendMessage({
          action: 'sendPayment',
          authToken: result.authToken,
          recipient: message.data.recipient,
          amount: message.data.amount,
          note: message.data.note
        }, (response) => {
          window.postMessage({
            type: 'HANDCASH_PAYMENT_RESPONSE',
            id: message.id,
            data: response
          }, '*');
        });
      });
      break;

    case 'HANDCASH_GET_BALANCE':
      // Get balance
      chrome.storage.local.get(['authToken'], (result) => {
        if (!result.authToken) {
          window.postMessage({
            type: 'HANDCASH_BALANCE_RESPONSE',
            id: message.id,
            error: 'Not authenticated'
          }, '*');
          return;
        }

        chrome.runtime.sendMessage({
          action: 'getBalance',
          authToken: result.authToken
        }, (response) => {
          window.postMessage({
            type: 'HANDCASH_BALANCE_RESPONSE',
            id: message.id,
            data: response
          }, '*');
        });
      });
      break;

    case 'HANDCASH_SIGN_DATA':
      // Sign data with wallet
      chrome.storage.local.get(['authToken'], (result) => {
        if (!result.authToken) {
          window.postMessage({
            type: 'HANDCASH_SIGN_RESPONSE',
            id: message.id,
            error: 'Not authenticated'
          }, '*');
          return;
        }

        // Request signature from background script
        chrome.runtime.sendMessage({
          action: 'signData',
          authToken: result.authToken,
          data: message.data
        }, (response) => {
          window.postMessage({
            type: 'HANDCASH_SIGN_RESPONSE',
            id: message.id,
            data: response
          }, '*');
        });
      });
      break;
  }
}

// Inject the HandCash provider script into the page
const script = document.createElement('script');
script.src = chrome.runtime.getURL('inject.js');
script.onload = function() {
  this.remove();
};
(document.head || document.documentElement).appendChild(script);