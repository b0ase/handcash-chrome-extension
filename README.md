# HandCash Chrome Extension

A Chrome extension that integrates HandCash wallet functionality into your browser, allowing you to send and receive Bitcoin SV payments directly from web pages.

## Features

- 🔐 Secure OAuth authentication with HandCash
- 💰 View wallet balance in USD
- 📤 Send payments to any HandCash handle or paymail
- 📥 Receive payments with QR code
- 📜 Transaction history
- 🌐 Web3-compatible provider API for dApps
- 🎨 Beautiful gradient UI

## Setup

### Prerequisites

1. HandCash Developer Account
2. Node.js and npm installed
3. Chrome browser

### Installation Steps

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/handcash-chrome-extension.git
cd handcash-chrome-extension
```

2. **Install dependencies and build assets**
```bash
npm install
npm run build
```

3. **Configure HandCash App**
   - Go to [HandCash Developer Dashboard](https://dashboard.handcash.io)
   - Create a new app
   - Add Chrome extension redirect URI: `chrome-extension://YOUR_EXTENSION_ID/oauth2`
   - Copy your Client ID

4. **Update configuration**
   - Open `background.js`
   - Replace `YOUR_CLIENT_ID` with your HandCash app's Client ID

5. **Load extension in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `handcash-chrome-extension` directory
   - Copy the extension ID

6. **Update redirect URI**
   - Go back to HandCash Developer Dashboard
   - Update redirect URI with your actual extension ID:
     `chrome-extension://YOUR_ACTUAL_EXTENSION_ID/oauth2`

## Usage

### For Users

1. Click the HandCash extension icon in Chrome toolbar
2. Click "Connect Wallet" to authenticate with HandCash
3. Use the tabs to:
   - Send payments to handles or paymails
   - View and share your receive QR code
   - Check transaction history

### For Developers

The extension injects a HandCash provider into all web pages, accessible via:

```javascript
// Check if HandCash is available
if (window.handcash) {
  // Connect wallet
  const profile = await window.handcash.connect();
  console.log('Connected:', profile.handle);

  // Get balance
  const balance = await window.handcash.getBalance();
  console.log('Balance:', balance);

  // Send payment
  const txId = await window.handcash.pay({
    to: '$friend',
    amount: 1.50,
    description: 'Coffee payment'
  });
  console.log('Transaction:', txId);
}

// Listen for events
window.addEventListener('handcash:connect', (e) => {
  console.log('Wallet connected:', e.detail);
});

window.addEventListener('handcash:payment', (e) => {
  console.log('Payment sent:', e.detail);
});
```

## Project Structure

```
handcash-chrome-extension/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup UI
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── background.js         # Service worker for API calls
├── content.js            # Content script for page injection
├── inject.js             # Injected HandCash provider
├── icons/                # Extension icons
├── scripts/              # Build scripts
│   └── create-icons.js   # Icon generator
├── package.json          # Node dependencies
└── README.md            # Documentation
```

## API Reference

### Provider Methods

- `handcash.connect()` - Connect wallet via OAuth
- `handcash.disconnect()` - Disconnect wallet
- `handcash.getProfile()` - Get user profile
- `handcash.getBalance()` - Get wallet balance in USD
- `handcash.pay(options)` - Send payment
- `handcash.signData(data)` - Sign data with wallet

### Events

- `handcash:ready` - Provider is loaded
- `handcash:connect` - Wallet connected
- `handcash:disconnect` - Wallet disconnected
- `handcash:payment` - Payment sent
- `handcash:error` - Error occurred

## Security

- OAuth tokens are stored securely in Chrome's storage API
- All API calls are made over HTTPS
- Content scripts are isolated from web pages
- Sensitive operations require user interaction

## Development

### Building for production
```bash
npm run package
```
This creates a `handcash-extension.zip` file ready for Chrome Web Store submission.

### Testing
1. Make changes to the code
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Test your changes

## License

MIT

## Support

For issues or questions:
- HandCash Documentation: https://docs.handcash.io
- GitHub Issues: https://github.com/yourusername/handcash-chrome-extension/issues