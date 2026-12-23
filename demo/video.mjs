import { spawn } from 'node:child_process'; import { sunucu } from './sunucu.mjs';
sunucu.listen(4180, '127.0.0.1', () => spawn('npx', ['cypress', 'run'], { stdio: 'inherit', shell: true }).on('exit', (k) => { sunucu.close(); process.exitCode = k; }));
