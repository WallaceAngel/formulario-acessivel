import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const arquivos = new Map([
  ['/', ['demo.html', 'text/html; charset=utf-8']],
  ['/demo.html', ['demo.html', 'text/html; charset=utf-8']],
  ['/formulario-acessivel.js', ['formulario-acessivel.js', 'text/javascript; charset=utf-8']],
]);

const servidor = createServer(async (requisicao, resposta) => {
  const arquivo = arquivos.get(requisicao.url.split('?')[0]);
  if (requisicao.method !== 'GET' && requisicao.method !== 'HEAD') {
    resposta.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (!arquivo) {
    resposta.writeHead(404).end();
    return;
  }
  const [nome, tipo] = arquivo;
  try {
    const conteudo = await readFile(new URL(nome, import.meta.url));
    resposta.writeHead(200, { 'Content-Type': tipo, 'Content-Length': conteudo.length });
    resposta.end(requisicao.method === 'HEAD' ? undefined : conteudo);
  } catch (erro) {
    console.error(erro.message);
    resposta.writeHead(500).end();
  }
});

servidor.listen(4173, '127.0.0.1', () => {
  console.log('Demonstração em http://127.0.0.1:4173');
});
