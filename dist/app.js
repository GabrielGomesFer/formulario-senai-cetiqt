"use strict";
const form = document.querySelector('#registration');
const success = document.querySelector('#success');
const interests = Array.from(document.querySelectorAll('input[name="interests"]'));
const interestGroup = interests[0].closest('fieldset');
const interestError = document.createElement('small');
interestError.id = 'interests-error';
interestError.className = 'error';
interestError.setAttribute('aria-live', 'polite');
interestGroup.append(interestError);
interestGroup.querySelector('legend').append(' *');
interestGroup.querySelector('.field-hint').textContent = 'Selecione pelo menos um interesse.';
interests.forEach((interest) => interest.setAttribute('aria-describedby', 'interests-error'));
function validateInterests() {
    const valid = interests.some((interest) => interest.checked);
    interestError.textContent = valid ? '' : 'Selecione pelo menos um interesse.';
    interests.forEach((interest) => interest.setAttribute('aria-invalid', String(!valid)));
    return valid;
}
interests.forEach((interest) => interest.addEventListener('change', () => {
    success.hidden = true;
    if (interestError.textContent)
        validateInterests();
}));
const fields = {
    name: document.querySelector('#name'),
    email: document.querySelector('#email'),
    birth: document.querySelector('#birth'),
    gender: document.querySelector('#gender'),
    phone: document.querySelector('#phone'),
};
const messages = {
    name: { required: 'Informe seu nome completo.' },
    email: { required: 'Informe seu e-mail.', invalid: 'Informe um e-mail válido.' },
    birth: { required: 'Informe sua data de nascimento.' },
    gender: { required: 'Selecione uma opção.' },
    phone: { required: 'Informe seu telefone.', invalid: 'Use o formato (99) 99999-9999.' },
};
function validateField(name) {
    const field = fields[name];
    const error = document.querySelector(`#${name}-error`);
    const empty = field.value.trim() === '';
    field.setCustomValidity(empty && field.value !== '' ? messages[name].required : '');
    const invalid = empty || !field.checkValidity();
    error.textContent = invalid ? (empty ? messages[name].required : messages[name].invalid || messages[name].required) : '';
    field.classList.toggle('user-invalid', invalid);
    field.setAttribute('aria-invalid', String(invalid));
    return !invalid;
}
function formatPhone(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2)
        return digits.length ? `(${digits}` : '';
    if (digits.length <= 7)
        return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}
Object.keys(fields).forEach((name) => {
    const field = fields[name];
    field.addEventListener('input', () => {
        if (name === 'phone')
            field.value = formatPhone(field.value);
        success.hidden = true;
        if (field.classList.contains('user-invalid'))
            validateField(name);
    });
    field.addEventListener('blur', () => { if (field.value)
        validateField(name); });
    field.addEventListener('change', () => { if (field.classList.contains('user-invalid'))
        validateField(name); });
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    success.hidden = true;
    const invalidFields = Object.keys(fields).filter((name) => !validateField(name));
    const interestsValid = validateInterests();
    if (invalidFields.length) {
        fields[invalidFields[0]].focus();
        return;
    }
    if (!interestsValid) {
        interests[0].focus();
        return;
    }
    success.hidden = false;
});
form.addEventListener('reset', () => {
    success.hidden = true;
    interestError.textContent = '';
    interests.forEach((interest) => interest.removeAttribute('aria-invalid'));
    Object.keys(fields).forEach((name) => {
        fields[name].classList.remove('user-invalid');
        fields[name].removeAttribute('aria-invalid');
        fields[name].setCustomValidity('');
        document.querySelector(`#${name}-error`).textContent = '';
    });
});
