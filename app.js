const PHONE = '5585987598496';
const whatsappUrl = message => `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
document.querySelectorAll('[data-contact]').forEach(link => {
  link.href = whatsappUrl('Olá, Francisco! Vim pelo site da FR Refrigeração e gostaria de atendimento.');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});
const form = document.getElementById('quote-form');
const steps = [...document.querySelectorAll('.form-step')];
let currentStep = 0;
let currentMessage = '';
function getMessage() {
  const data = new FormData(form);
  const value = key => String(data.get(key) || '').trim();
  const city = value('city') === 'Outra cidade' ? value('otherCity') : value('city');
  return [
    'Olá, Francisco! Gostaria de solicitar um orçamento pela página da FR Refrigeração.',
    '',
    `Nome: ${value('name')}`,
    `Serviço: ${value('service')}`,
    `Cidade: ${city}`,
    `Bairro: ${value('district')}`,
    `Ambiente: ${value('environment')}`,
    '',
    'DADOS DO APARELHO',
    `Tipo: ${value('type')}`,
    `Capacidade: ${value('capacity')}`,
    `Marca / modelo: ${value('model') || 'Não informado'}`,
    `Quantidade: ${value('quantity')}`,
    ...(value('details') ? ['', `Observações: ${value('details')}`] : []),
    '',
    'Podemos conversar sobre o valor e a disponibilidade de atendimento?'
  ].join('\n');
}
function validStep(index) {
  const controls = [...steps[index].querySelectorAll('input,select,textarea')];
  for (const control of controls) {
    if (control.required && control.type === 'text') control.value = control.value.trim();
    if (!control.checkValidity()) {
      control.reportValidity();
      control.focus();
      return false;
    }
  }
  return true;
}
function showStep(index,focus = true) {
  currentStep = index;
  steps.forEach((step,i) => step.hidden = i !== index);
  document.getElementById('step-count').textContent = `Etapa ${index + 1} de 3`;
  document.getElementById('progress').style.width = `${(index + 1) / 3 * 100}%`;
  document.getElementById('copy-status').textContent = '';
  if (index === 2) {
    currentMessage = getMessage();
    document.getElementById('message-preview').textContent = currentMessage;
    document.getElementById('send-whatsapp').href = whatsappUrl(currentMessage);
  }
  if (focus) {
    const title = steps[index].querySelector('h3');
    title.tabIndex = -1;
    title.focus({preventScroll:true});
    document.querySelector('.form-card').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
}
document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click',() => {
  if (validStep(currentStep)) showStep(Math.min(currentStep + 1,2));
}));
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click',() => showStep(Math.max(currentStep - 1,0))));
form.addEventListener('submit',event => {
  event.preventDefault();
  if (currentStep < 2 && validStep(currentStep)) showStep(currentStep + 1);
});
form.elements.city.addEventListener('change',() => {
  const other = form.elements.city.value === 'Outra cidade';
  document.getElementById('other-city-field').hidden = !other;
  form.elements.otherCity.required = other;
  form.elements.otherCity.disabled = !other;
});
form.elements.otherCity.disabled = true;
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click',() => {
  const radio = [...form.elements.service].find(input => input.value === link.dataset.service);
  if (radio) radio.checked = true;
  showStep(0,false);
}));
document.getElementById('copy-message').addEventListener('click',async () => {
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(currentMessage);
    status.textContent = 'Mensagem copiada. Você pode colar na conversa com a FR.';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(document.getElementById('message-preview'));
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Selecione e copie a mensagem acima, ou use o botão para abrir o WhatsApp.';
  }
});
showStep(0,false);
