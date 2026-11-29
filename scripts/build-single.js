// Baut dist/daemmer.html: eine einzige Datei mit allem drin (für Artifacts / zum Verschicken).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const between = (a, b) => html.split(a)[1].split(b)[0].trim();
const head = between('<!-- APP:HEAD:START -->', '<!-- APP:HEAD:END -->');
const body = between('<!-- APP:BODY:START -->', '<!-- APP:BODY:END -->');
const out = `<title>Dämmer</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="theme-color" content="#0e0c15">
${head}
<style>
${read('styles.css')}
</style>
${body}
<script>
${read('data.js')}
</script>
<script>
${read('app.js')}
</script>
`;
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/daemmer.html'), out);
console.log('dist/daemmer.html', (out.length / 1024).toFixed(1) + ' KB');
