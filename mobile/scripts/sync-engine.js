// Copies the website's engine and airport data into the app so both stay identical.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..', 'src'), out = path.join(__dirname, '..', 'src', 'lib');
fs.copyFileSync(path.join(root, 'engine.js'), path.join(out, 'engine.js'));
fs.copyFileSync(path.join(root, 'data.json'), path.join(out, 'data.json'));
console.log('engine.js and data.json copied from ../src');
