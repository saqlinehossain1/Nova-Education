const fs = require('fs');
const path = require('path');

const dashPath = path.join(__dirname, '../../client/src/pages/Dashboard.jsx');
let content = fs.readFileSync(dashPath, 'utf8');

if (!content.includes('../apiConfig')) {
  content = "import { API_BASE_URL, SERVER_BASE_URL, getImageUrl as resolveImageUrl } from '../apiConfig';\n" + content;
}

// Replace all hardcoded http://localhost:5000/api
content = content.replace(/'http:\/\/localhost:5000\/api/g, '`${API_BASE_URL}');
content = content.replace(/`http:\/\/localhost:5000\/api/g, '`${API_BASE_URL}');

// Replace any remaining http://localhost:5000
content = content.replace(/'http:\/\/localhost:5000/g, '`${SERVER_BASE_URL}');
content = content.replace(/`http:\/\/localhost:5000/g, '`${SERVER_BASE_URL}');

// Replace local getImageUrl implementation
const oldGetImg = `  const getImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
      return url;
    }
    return \`http://localhost:5000\${url.startsWith('/') ? '' : '/'}\${url}\`;
  };`;

const newGetImg = `  const getImageUrl = (url) => {
    return resolveImageUrl(url);
  };`;

if (content.includes('http://localhost:5000')) {
  content = content.replace(/http:\/\/localhost:5000/g, '${SERVER_BASE_URL}');
}

fs.writeFileSync(dashPath, content, 'utf8');
console.log('Successfully updated Dashboard.jsx to use dynamic API_BASE_URL and SERVER_BASE_URL');
