# Formulário Acessível

Biblioteca JavaScript sem dependências para mostrar erros de formulários HTML em português. Feita para formulários de contato de sites e pequenos projetos.

Quando a pessoa tenta enviar um formulário inválido, ela recebe um resumo com links para os campos que precisam de correção. Cada mensagem também aparece junto ao campo e é associada a ele com `aria-describedby`, preservando as dicas existentes. O resumo recebe o foco e os erros são atualizados enquanto a pessoa corrige os campos.

## Experimente

**[Abra a demonstração online](https://wallaceangel.github.io/formulario-acessivel/demo.html)** para testar no navegador, sem instalar nada.

### Executar localmente

Na raiz do repositório, com Node.js instalado:

```sh
node servidor-demo.mjs
```

Abra [a demonstração local](http://127.0.0.1:4173), tente enviar o formulário vazio e use Tab e Enter para percorrer o resumo. A demonstração faz toda a validação no navegador e não envia os dados digitados.

## Uso em produção

**[Andréa Zacarias Advocacia — formulário de primeiro contato](https://andreazacariasadv.com.br/#contato)**. A biblioteca mostra os erros antes de preparar a mensagem para revisão no WhatsApp. A integração foi feita pelo mantenedor da biblioteca em um site de cliente.

Verifiquei no site público, com teclado, que tentar continuar com o nome vazio ou contendo apenas espaços move o foco para o resumo de erros. Com Tab e Enter, o link do resumo volta ao campo **Seu nome**. Nenhuma mensagem foi enviada durante o teste.

## Integre ao seu site

Copie [`formulario-acessivel.js`](formulario-acessivel.js) para o projeto. Use rótulos visíveis e declare as regras no HTML, como `required`, `type="email"` e `minlength`. O módulo aproveita a validação do navegador e, se o JavaScript estiver desativado, o comportamento nativo continua disponível.

```html
<form id="contato" action="/contato" method="post">
  <label for="email">E-mail</label>
  <input id="email" name="email" type="email" autocomplete="email" required
         data-erro-obrigatorio="Informe seu e-mail.">

  <label for="mensagem">Mensagem</label>
  <textarea id="mensagem" name="mensagem" required minlength="10"
            data-erro-formato="Escreva pelo menos 10 caracteres."></textarea>

  <button type="submit">Enviar</button>
</form>

<script type="module">
  import { aprimorarFormulario } from './formulario-acessivel.js';
  aprimorarFormulario(document.querySelector('#contato'));
</script>
```

- `data-erro-obrigatorio` altera a mensagem de campo vazio. `data-erro-formato` altera a mensagem das outras restrições. Mensagens definidas com `setCustomValidity()` têm prioridade.
- Estilize `[data-resumo-erros]`, `[data-erro-campo]` e `[aria-invalid="true"]` no CSS do site. Preserve um indicador de foco visível e use texto para identificar os erros.

### Exemplo de CSS para os estados de erro

Este ponto de partida combina bordas, espaçamento, contraste alto e foco visível sem depender do CSS da demonstração:

```css
[data-resumo-erros] {
  margin-block-end: 1.5rem;
  padding: 1rem 1.25rem;
  border: 1px solid #a54032;
  border-inline-start: 4px solid #a54032;
  background: #fff1ed;
  color: #3a120d;
}

[data-resumo-erros]:focus,
[data-resumo-erros] a:focus-visible,
[aria-invalid="true"]:focus-visible {
  outline: 3px solid #165947;
  outline-offset: 3px;
}

[data-resumo-erros] a {
  color: #872921;
  text-decoration: underline;
}

[aria-invalid="true"] {
  border: 2px solid #9a3025;
}

[data-erro-campo] {
  margin: 0.45rem 0 0;
  padding-inline-start: 0.5rem;
  border-inline-start: 3px solid #9a3025;
  color: #872921;
  font-size: 0.92rem;
  font-weight: 600;
}
```

- `aprimorarFormulario(formulario)` devolve uma função que desativa a integração. Se o site já tem um listener de envio, consulte `evento.defaultPrevented` antes de mandar os dados. Prefira `requestSubmit()` para disparar o fluxo por código.

O módulo cuida da validação no navegador. Implemente o endpoint de recebimento e valide os dados no servidor. Teste o formulário completo com teclado e leitores de tela no projeto em que ele será usado.

## Contribuições

- **Teste com teclado.** Na [demo online](https://wallaceangel.github.io/formulario-acessivel/demo.html), tente enviar o formulário vazio. Verifique se o foco vai para o resumo, se Tab e Enter levam ao campo certo e se o erro desaparece após a correção.
- **Teste com leitor de tela.** Use NVDA com Firefox ou VoiceOver com Safari e relate como o resumo e a mensagem de cada campo foram anunciados.
- **Experimente em um formulário seu.** Se integrar a biblioteca, conte quais campos e regras você usou e o que faltou para a integração funcionar bem.

[Abra uma issue](https://github.com/WallaceAngel/formulario-acessivel/issues/new) com o navegador, a tecnologia assistiva (se usada) e o passo a passo. Para um bug, diga o que esperava e o que aconteceu. Use dados fictícios nos exemplos.

[Guia de notificações em formulários do W3C WAI](https://www.w3.org/WAI/tutorials/forms/notifications/) · [Validação de formulários no MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation) · [Licença MIT](LICENSE)
