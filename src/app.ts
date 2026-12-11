type FieldName = 'name' | 'email' | 'birth' | 'gender' | 'phone';
type FormField = HTMLInputElement | HTMLSelectElement;

const form = document.querySelector<HTMLFormElement>('#registration')!;
const success = document.querySelector<HTMLElement>('#success')!;
const interests = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="interests"]'));
const interestGroup = interests[0].closest('fieldset')!;
const interestError = document.createElement('small');
interestError.id = 'interests-error';
interestError.className = 'error';
interestError.setAttribute('aria-live', 'polite');
interestGroup.append(interestError);
interestGroup.querySelector('legend')!.append(' *');
interestGroup.querySelector('.field-hint')!.textContent = 'Selecione pelo menos um interesse.';
interests.forEach((interest: HTMLInputElement): void => interest.setAttribute('aria-describedby', 'interests-error'));

function validateInterests(): boolean {
  const valid = interests.some((interest: HTMLInputElement): boolean => interest.checked);
  interestError.textContent = valid ? '' : 'Selecione pelo menos um interesse.';
  interests.forEach((interest: HTMLInputElement): void => interest.setAttribute('aria-invalid', String(!valid)));
  return valid;
}
interests.forEach((interest: HTMLInputElement): void => interest.addEventListener('change', (): void => {
  success.hidden = true;
  if (interestError.textContent) validateInterests();
}));
const fields: Record<FieldName, FormField> = {
  name: document.querySelector<HTMLInputElement>('#name')!,
  email: document.querySelector<HTMLInputElement>('#email')!,
  birth: document.querySelector<HTMLInputElement>('#birth')!,
  gender: document.querySelector<HTMLSelectElement>('#gender')!,
  phone: document.querySelector<HTMLInputElement>('#phone')!,
};
const messages: Record<FieldName, { required: string; invalid?: string }> = {
  name: { required: 'Informe seu nome completo.' },
  email: { required: 'Informe seu e-mail.', invalid: 'Informe um e-mail válido.' },
  birth: { required: 'Informe sua data de nascimento.' },
  gender: { required: 'Selecione uma opção.' },
  phone: { required: 'Informe seu telefone.', invalid: 'Use o formato (99) 99999-9999.' },
};

function validateField(name: FieldName): boolean {
  const field = fields[name];
  const error = document.querySelector<HTMLElement>(`#${name}-error`)!;
  const empty = field.value.trim() === '';
  field.setCustomValidity(empty && field.value !== '' ? messages[name].required : '');
  const invalid = empty || !field.checkValidity();
  error.textContent = invalid ? (empty ? messages[name].required : messages[name].invalid || messages[name].required) : '';
  field.classList.toggle('user-invalid', invalid);
  field.setAttribute('aria-invalid', String(invalid));
  return !invalid;
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

(Object.keys(fields) as FieldName[]).forEach((name: FieldName): void => {
  const field = fields[name];
  field.addEventListener('input', (): void => {
    if (name === 'phone') field.value = formatPhone(field.value);
    success.hidden = true;
    if (field.classList.contains('user-invalid')) validateField(name);
  });
  field.addEventListener('blur', (): void => { if (field.value) validateField(name); });
  field.addEventListener('change', (): void => { if (field.classList.contains('user-invalid')) validateField(name); });
});

form.addEventListener('submit', (event: SubmitEvent): void => {
  event.preventDefault();
  success.hidden = true;
  const invalidFields = (Object.keys(fields) as FieldName[]).filter((name: FieldName): boolean => !validateField(name));
  const interestsValid = validateInterests();
  if (invalidFields.length) { fields[invalidFields[0]].focus(); return; }
  if (!interestsValid) { interests[0].focus(); return; }
  success.hidden = false;
});

form.addEventListener('reset', (): void => {
  success.hidden = true;
  interestError.textContent = '';
  interests.forEach((interest: HTMLInputElement): void => interest.removeAttribute('aria-invalid'));
  (Object.keys(fields) as FieldName[]).forEach((name: FieldName): void => {
    fields[name].classList.remove('user-invalid');
    fields[name].removeAttribute('aria-invalid');
    fields[name].setCustomValidity('');
    document.querySelector<HTMLElement>(`#${name}-error`)!.textContent = '';
  });
});
