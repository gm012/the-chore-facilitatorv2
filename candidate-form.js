(() => {
  const form = document.querySelector('[data-enquiry-form="candidate"]');
  if (!form) return;
  const training = form.elements.first_aid, year = form.elements.first_aid_year;
  year.max = new Date().getFullYear();
  function updateTraining() {
    const trained = ['yes', 'expired'].includes(training.value);
    document.getElementById('training-year-group').hidden = !trained;
    year.disabled = !trained;
    year.required = trained;
  }
  training.addEventListener('change', updateTraining);
  updateTraining();
  const salary = form.elements.salary_expectations, period = form.elements.salary_period;
  const updateSalary = () => { period.required = salary.value !== ''; };
  salary.addEventListener('input', updateSalary);
  updateSalary();
  const list = document.getElementById('reference-list');
  const add = document.getElementById('add-reference');
  const status = document.getElementById('reference-status');
  let sequence = 1;
  function renumber() {
    [...list.children].forEach((entry, index) => {
      entry.querySelector('legend').textContent = `Reference ${index + 1}`;
      entry.querySelectorAll('[name]').forEach(input => input.name = input.name.replace(/references\[\d+\]/, `references[${index}]`));
      entry.querySelector('[data-remove-reference]')?.setAttribute('aria-label', `Remove reference ${index + 1}`);
    });
    add.disabled = list.children.length >= 20;
  }
  add.addEventListener('click', () => {
    if (list.children.length >= 20) return;
    const clone = list.firstElementChild.cloneNode(true);
    sequence++;
    clone.querySelectorAll('input, textarea').forEach(input => {
      const label = clone.querySelector(`label[for="${input.id}"]`);
      input.id = input.id.replace(/reference-\d+-/, `reference-${sequence}-`);
      label.htmlFor = input.id;
      input.value = '';
    });
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'text-link reference-remove';
    remove.dataset.removeReference = ''; remove.textContent = 'Remove reference';
    remove.addEventListener('click', () => {
      clone.remove(); renumber(); add.focus();
      status.textContent = `${list.children.length} references included.`;
    });
    clone.append(remove); list.append(clone); renumber();
    clone.querySelector('input').focus();
    status.textContent = `Reference ${list.children.length} added.`;
  });
  const uploads = [...form.querySelectorAll('input[type="file"]')];
  function checkFiles() {
    uploads.forEach(input => input.setCustomValidity(''));
    const all = uploads.flatMap(input => [...input.files]);
    for (const input of uploads) {
      if (input.files.length > 5) input.setCustomValidity('Choose no more than five supporting documents.');
      for (const file of input.files) {
        if (!/\.(pdf|png|jpe?g)$/i.test(file.name)) input.setCustomValidity('Choose a PDF, JPG or PNG file.');
        if (!file.size || file.size > 8 * 1024 * 1024) input.setCustomValidity('Each file must be between 1 byte and 8 MB.');
      }
    }
    if (all.reduce((sum, f) => sum + f.size, 0) > 24 * 1024 * 1024) uploads[1].setCustomValidity('Keep the combined file size below 24 MB.');
  }
  uploads.forEach(input => input.addEventListener('change', checkFiles));
  form.addEventListener('reset', () => setTimeout(() => {
    [...list.children].slice(1).forEach(entry => entry.remove());
    renumber(); updateTraining(); updateSalary(); checkFiles(); status.textContent = '';
  }, 0));
})();
