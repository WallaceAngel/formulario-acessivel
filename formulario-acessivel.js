const formularios = new WeakMap();
let proximoId = 0;

function idDisponivel(documento) {
  let id;
  do {
    id = `formulario-acessivel-${++proximoId}`;
  } while (documento.getElementById(id));
  return id;
}

function nomeDoCampo(campo) {
  return Array.from(campo.labels ?? [], (rotulo) => rotulo.textContent.trim())
    .filter(Boolean)
    .join(' ') || campo.getAttribute('aria-label') || campo.name || 'Campo';
}

function mensagemDoCampo(campo) {
  const { validity: validade, dataset } = campo;
  if (validade.customError) return campo.validationMessage;
  if (validade.valueMissing) return dataset.erroObrigatorio || 'Preencha este campo.';
  if (dataset.erroFormato) return dataset.erroFormato;
  if (validade.typeMismatch && campo.type === 'email') return 'Informe um e-mail válido.';
  return campo.validationMessage;
}

/** Acrescenta mensagens e um resumo navegável à validação de um formulário HTML. */
export function aprimorarFormulario(formulario) {
  if (formulario?.localName !== 'form') throw new TypeError('Informe um formulário HTML.');
  if (formularios.has(formulario)) return formularios.get(formulario);

  const documento = formulario.ownerDocument;
  const semValidacaoOriginal = formulario.noValidate;
  const errosVisiveis = new Map();
  const resumo = documento.createElement('section');
  const titulo = documento.createElement('h2');
  const lista = documento.createElement('ul');

  titulo.id = idDisponivel(documento);
  titulo.textContent = 'Confira os campos abaixo';
  resumo.dataset.resumoErros = '';
  resumo.hidden = true;
  resumo.tabIndex = -1;
  resumo.setAttribute('aria-labelledby', titulo.id);
  resumo.append(titulo, lista);

  function removerErro(campo) {
    const { aviso, invalidoOriginal } = errosVisiveis.get(campo);
    const descricoes = (campo.getAttribute('aria-describedby') ?? '').split(/\s+/);
    const restantes = descricoes.filter((id) => id && id !== aviso.id);
    if (restantes.length) campo.setAttribute('aria-describedby', restantes.join(' '));
    else campo.removeAttribute('aria-describedby');

    if (campo.getAttribute('aria-invalid') === 'true') {
      if (invalidoOriginal === null) campo.removeAttribute('aria-invalid');
      else campo.setAttribute('aria-invalid', invalidoOriginal);
    }
    aviso.remove();
    errosVisiveis.delete(campo);
  }

  function limparErros() {
    for (const campo of errosVisiveis.keys()) removerErro(campo);
    lista.replaceChildren();
    resumo.hidden = true;
  }

  function atualizarErros() {
    const erros = new Map();
    const gruposDeRadio = new Set();

    for (const campo of formulario.elements) {
      if (!campo.willValidate || campo.validity.valid) continue;
      if (campo.type === 'radio' && campo.name && campo.validity.valueMissing) {
        if (gruposDeRadio.has(campo.name)) continue;
        gruposDeRadio.add(campo.name);
      }
      erros.set(campo, mensagemDoCampo(campo));
    }

    for (const campo of errosVisiveis.keys()) {
      if (!erros.has(campo)) removerErro(campo);
    }

    const itens = [];
    for (const [campo, mensagem] of erros) {
      if (!errosVisiveis.has(campo)) {
        const aviso = documento.createElement('p');
        aviso.id = idDisponivel(documento);
        aviso.dataset.erroCampo = '';
        const descricoes = campo.getAttribute('aria-describedby');
        errosVisiveis.set(campo, { aviso, invalidoOriginal: campo.getAttribute('aria-invalid') });
        campo.setAttribute('aria-describedby', [descricoes, aviso.id].filter(Boolean).join(' '));
        campo.setAttribute('aria-invalid', 'true');
        (campo.closest('label') ?? campo).after(aviso);
      }

      errosVisiveis.get(campo).aviso.textContent = mensagem;
      if (!campo.id) campo.id = idDisponivel(documento);

      const item = documento.createElement('li');
      const link = documento.createElement('a');
      link.href = `#${encodeURIComponent(campo.id)}`;
      link.textContent = `${nomeDoCampo(campo)} — ${mensagem}`;
      link.addEventListener('click', (evento) => {
        evento.preventDefault();
        campo.focus();
      });
      item.append(link);
      itens.push(item);
    }

    lista.replaceChildren(...itens);
    resumo.hidden = erros.size === 0;
    return erros.size;
  }

  function aoEnviar(evento) {
    if (evento.submitter?.formNoValidate) {
      limparErros();
      return;
    }
    if (atualizarErros()) {
      evento.preventDefault();
      resumo.focus();
    }
  }

  function aoEditar() {
    if (!resumo.hidden) atualizarErros();
  }

  function aoRedefinir(evento) {
    queueMicrotask(() => {
      if (!evento.defaultPrevented) limparErros();
    });
  }

  formulario.prepend(resumo);
  formulario.addEventListener('submit', aoEnviar, true);
  formulario.addEventListener('input', aoEditar);
  formulario.addEventListener('change', aoEditar);
  formulario.addEventListener('reset', aoRedefinir);
  formulario.noValidate = true;

  function desativar() {
    if (formularios.get(formulario) !== desativar) return;
    formulario.removeEventListener('submit', aoEnviar, true);
    formulario.removeEventListener('input', aoEditar);
    formulario.removeEventListener('change', aoEditar);
    formulario.removeEventListener('reset', aoRedefinir);
    limparErros();
    resumo.remove();
    formulario.noValidate = semValidacaoOriginal;
    formularios.delete(formulario);
  }

  formularios.set(formulario, desativar);
  return desativar;
}
