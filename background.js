// HandCash API configuration
const HANDCASH_API_BASE = 'https://api.handcash.io';
const HANDCASH_AUTH_URL = 'https://app.handcash.io/oauth/authorize';
const CLIENT_ID = 'YOUR_CLIENT_ID'; // Replace with your HandCash app ID
const REDIRECT_URI = chrome.identity.getRedirectURL('oauth2');

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'authenticate':
      authenticateUser().then(sendResponse);
      return true; // Will respond asynchronously

    case 'getBalance':
      getBalance(request.authToken).then(sendResponse);
      return true;

    case 'getTransactions':
      getTransactions(request.authToken).then(sendResponse);
      return true;

    case 'sendPayment':
      sendPayment(request).then(sendResponse);
      return true;

    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
});

// OAuth authentication flow
async function authenticateUser() {
  try {
    // Build OAuth URL
    const authUrl = `${HANDCASH_AUTH_URL}?` + new URLSearchParams({
      client_id: CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      response_type: 'token',
      scope: 'read write'
    });

    // Launch OAuth flow
    const redirectUrl = await chrome.identity.launchWebAuthFlow({
      url: authUrl,
      interactive: true
    });

    // Extract auth token from redirect URL
    const urlParams = new URLSearchParams(new URL(redirectUrl).hash.substring(1));
    const authToken = urlParams.get('access_token');

    if (!authToken) {
      throw new Error('No auth token received');
    }

    // Get user profile
    const userProfile = await getUserProfile(authToken);

    return {
      success: true,
      authToken,
      userProfile
    };
  } catch (error) {
    console.error('Authentication error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Get user profile from HandCash API
async function getUserProfile(authToken) {
  const response = await fetch(`${HANDCASH_API_BASE}/v1/profile`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to get user profile');
  }

  const data = await response.json();
  return {
    handle: data.handle,
    paymail: data.paymail,
    displayName: data.displayName,
    avatarUrl: data.avatarUrl
  };
}

// Get user balance
async function getBalance(authToken) {
  try {
    const response = await fetch(`${HANDCASH_API_BASE}/v1/wallet/balance`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to get balance');
    }

    const data = await response.json();
    return {
      success: true,
      balance: data.totalAmountInUSD
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Get transaction history
async function getTransactions(authToken) {
  try {
    const response = await fetch(`${HANDCASH_API_BASE}/v1/wallet/transactions?limit=20`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to get transactions');
    }

    const data = await response.json();
    const transactions = data.items.map(tx => ({
      id: tx.transactionId,
      type: tx.type === 'receive' ? 'receive' : 'send',
      handle: tx.participants[0]?.handle || 'Unknown',
      amount: tx.amountInUSD,
      timestamp: tx.timestamp,
      note: tx.note
    }));

    return {
      success: true,
      transactions
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Send payment
async function sendPayment({ authToken, recipient, amount, note }) {
  try {
    const response = await fetch(`${HANDCASH_API_BASE}/v1/wallet/pay`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        payments: [{
          destination: recipient,
          currencyCode: 'USD',
          amount: amount,
          description: note || ''
        }]
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Payment failed');
    }

    const data = await response.json();
    return {
      success: true,
      transactionId: data.transactionId
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('HandCash extension installed');
});

// Content script injection for web3 compatibility
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Inject HandCash provider into web pages
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['inject.js'],
      world: 'MAIN'
    }).catch(() => {
      // Ignore errors for restricted pages
    });
  }
});