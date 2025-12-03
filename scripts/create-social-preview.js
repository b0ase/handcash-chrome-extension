const { createCanvas, registerFont } = require('canvas');
const fs = require('fs');
const path = require('path');

// Create social preview image (1280x640 - GitHub's recommended size)
function createSocialPreview() {
  const width = 1280;
  const height = 640;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Create gradient background (HandCash green theme)
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#00d54b'); // HandCash green
  gradient.addColorStop(1, '#00a838'); // Darker green
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add subtle pattern overlay
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let i = 0; i < width; i += 40) {
    for (let j = 0; j < height; j += 40) {
      if ((i + j) % 80 === 0) {
        ctx.fillRect(i, j, 20, 20);
      }
    }
  }

  // Draw Chrome browser icon background circle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.beginPath();
  ctx.arc(width / 2, 200, 80, 0, Math.PI * 2);
  ctx.fill();

  // Draw Chrome logo (simplified)
  const centerX = width / 2;
  const centerY = 200;
  const radius = 60;
  
  // Chrome colors
  const colors = ['#ea4335', '#fbbc04', '#34a853', '#4285f4'];
  const segments = 3;
  
  // Draw outer circle
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();
  
  // Draw center circle
  ctx.fillStyle = '#4285f4';
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.4, 0, Math.PI * 2);
  ctx.fill();
  
  // Draw segments
  for (let i = 0; i < segments; i++) {
    const angle = (i * 2 * Math.PI) / segments - Math.PI / 2;
    const nextAngle = ((i + 1) * 2 * Math.PI) / segments - Math.PI / 2;
    
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius * 0.9, angle, nextAngle);
    ctx.closePath();
    ctx.fill();
  }

  // Add HandCash "H" logo overlay
  ctx.fillStyle = 'white';
  ctx.font = 'bold 45px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', centerX, centerY);

  // Main title
  ctx.fillStyle = 'white';
  ctx.font = 'bold 72px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HandCash', width / 2, 340);
  
  // Subtitle
  ctx.font = 'bold 42px Arial';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fillText('Chrome Browser Extension', width / 2, 410);

  // Feature badges
  const features = ['Send & Receive BSV', 'Web3 Provider', 'OAuth Secure'];
  const badgeWidth = 280;
  const badgeHeight = 50;
  const badgeSpacing = 20;
  const totalWidth = (badgeWidth * features.length) + (badgeSpacing * (features.length - 1));
  const startX = (width - totalWidth) / 2;
  const badgeY = 500;

  features.forEach((feature, index) => {
    const x = startX + (index * (badgeWidth + badgeSpacing));
    
    // Badge background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.roundRect(x, badgeY, badgeWidth, badgeHeight, 25);
    ctx.fill();
    
    // Badge border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, badgeY, badgeWidth, badgeHeight, 25);
    ctx.stroke();
    
    // Badge text
    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(feature, x + badgeWidth / 2, badgeY + badgeHeight / 2);
  });

  // Add decorative elements
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  
  // Top left decoration
  ctx.beginPath();
  ctx.moveTo(50, 50);
  ctx.lineTo(150, 50);
  ctx.moveTo(50, 50);
  ctx.lineTo(50, 150);
  ctx.stroke();
  
  // Top right decoration
  ctx.beginPath();
  ctx.moveTo(width - 50, 50);
  ctx.lineTo(width - 150, 50);
  ctx.moveTo(width - 50, 50);
  ctx.lineTo(width - 50, 150);
  ctx.stroke();
  
  // Bottom left decoration
  ctx.beginPath();
  ctx.moveTo(50, height - 50);
  ctx.lineTo(150, height - 50);
  ctx.moveTo(50, height - 50);
  ctx.lineTo(50, height - 150);
  ctx.stroke();
  
  // Bottom right decoration
  ctx.beginPath();
  ctx.moveTo(width - 50, height - 50);
  ctx.lineTo(width - 150, height - 50);
  ctx.moveTo(width - 50, height - 50);
  ctx.lineTo(width - 50, height - 150);
  ctx.stroke();

  // GitHub corner badge
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.moveTo(width - 200, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, 200);
  ctx.closePath();
  ctx.fill();
  
  ctx.save();
  ctx.translate(width - 100, 100);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = 'white';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('OPEN SOURCE', 0, 0);
  ctx.restore();

  // Save the image
  const buffer = canvas.toBuffer('image/png');
  const outputPath = path.join(__dirname, '..', 'social-preview.png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Social preview created: ${outputPath}`);
  console.log(`Image dimensions: ${width}x${height}`);
  console.log('\nTo add to GitHub:');
  console.log('1. Go to your repository settings');
  console.log('2. Scroll down to "Social preview"');
  console.log('3. Click "Edit" and upload social-preview.png');
}

// Create the social preview
createSocialPreview();