import fs from 'node:fs';
const html=fs.readFileSync(process.argv[2]||new URL('../index.html',import.meta.url),'utf8');
const start=html.indexOf('const SYSTEM_PROMPT = '+String.fromCharCode(96));
if(start<0)throw Error('Prompt not found');
const value=html.slice(start+'const SYSTEM_PROMPT = '.length+1).split(String.fromCharCode(96)+';')[0];
if(!value.includes('FORMATO DI OUTPUT')||value.includes(String.fromCharCode(36,123))||value.includes(String.fromCharCode(92)))throw Error('Review prompt manually');
fs.writeFileSync(new URL('./extension/prompt.js',import.meta.url),'// Original prompt, MIT. Live API requires owner approval.\nexport const SYSTEM_PROMPT = '+JSON.stringify(value)+';\nexport const LIVE_API_ENABLED = true;\n');
