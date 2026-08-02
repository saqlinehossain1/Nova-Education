const fs = require('fs');
const path = require('path');

const dashPath = path.join(__dirname, '../../client/src/pages/Dashboard.jsx');
let content = fs.readFileSync(dashPath, 'utf8');

// Fix any `${API_BASE_URL}...` with mismatched trailing single or double quote
content = content.replace(/`\$\{API_BASE_URL\}([^`'\n]+)'/g, '`${API_BASE_URL}$1`');
content = content.replace(/`\$\{API_BASE_URL\}([^`'\n]+)"/g, '`${API_BASE_URL}$1`');
content = content.replace(/`\$\{SERVER_BASE_URL\}([^`'\n]+)'/g, '`${SERVER_BASE_URL}$1`');
content = content.replace(/`\$\{SERVER_BASE_URL\}([^`'\n]+)"/g, '`${SERVER_BASE_URL}$1`');

fs.writeFileSync(dashPath, content, 'utf8');
console.log('Fixed mismatched quotes in Dashboard.jsx');
