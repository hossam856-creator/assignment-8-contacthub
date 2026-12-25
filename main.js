(function () {
  const storageKey = 'contacthub_contacts_v1';
  let contacts = loadContacts();
  let photoData = '';
  const modalElement = document.getElementById('contactModal');
  const modal = new bootstrap.Modal(modalElement);
  const form = document.getElementById('contactForm');
  const byId = (id) => document.getElementById(id);

  function loadContacts() {
    try { return JSON.parse(localStorage.getItem(storageKey)) || []; }
    catch { return []; }
  }
  function saveContacts() { localStorage.setItem(storageKey, JSON.stringify(contacts)); }
  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || '?';
  }
  function escapeHTML(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  function avatar(contact, extra = '') {
    return contact.photo
      ? `<img class="contact-avatar ${extra}" src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
      : `<div class="contact-avatar ${extra}" aria-hidden="true">${escapeHTML(initials(contact.name))}</div>`;
  }
  function renderSideItem(contact, kind) {
    const tint = kind === 'favorite' ? 'favorite' : 'emergency';
    return `<a class="side-contact" href="tel:${encodeURIComponent(contact.phone)}" aria-label="Call ${escapeHTML(contact.name)}">${avatar(contact)}<div class="side-info"><strong title="${escapeHTML(contact.name)}">${escapeHTML(contact.name)}</strong><small>${escapeHTML(contact.phone)}</small></div><span class="action-btn ${tint}" aria-hidden="true"><i class="fa-solid fa-phone"></i></span></a>`;
  }
  function renderCard(contact) {
    const safePhone = encodeURIComponent(contact.phone);
    const email = contact.email ? `<div class="contact-line"><span class="line-icon line-email"><i class="fa-solid fa-envelope"></i></span><span>${escapeHTML(contact.email)}</span></div>` : '';
    const address = contact.address ? `<div class="contact-line"><span class="line-icon line-address"><i class="fa-solid fa-location-dot"></i></span><span>${escapeHTML(contact.address)}</span></div>` : '';
    const tags = `${contact.group ? `<span class="tag">${escapeHTML(contact.group)}</span>` : ''}${contact.isEmergency ? '<span class="tag emergency-tag"><i class="fa-solid fa-heart-pulse me-1"></i>Emergency</span>' : ''}`;
    return `<article class="contact-card" data-id="${escapeHTML(contact.id)}"><div class="contact-main"><div class="contact-top"><div class="avatar-wrap">${avatar(contact)}${contact.isFavorite ? '<span class="badge-dot badge-fav"><i class="fa-solid fa-star"></i></span>' : ''}${contact.isEmergency ? '<span class="badge-dot badge-emergency"><i class="fa-solid fa-heart-pulse"></i></span>' : ''}</div><div><h2 class="contact-name">${escapeHTML(contact.name)}</h2><div class="contact-line mt-0"><span class="line-icon line-phone"><i class="fa-solid fa-phone"></i></span><span>${escapeHTML(contact.phone)}</span></div></div></div>${email}${address}${tags ? `<div>${tags}</div>` : ''}</div><div class="contact-actions"><a class="action-btn call" href="tel:${safePhone}" aria-label="Call"><i class="fa-solid fa-phone"></i></a>${contact.email ? `<a class="action-btn mail" href="mailto:${encodeURIComponent(contact.email)}" aria-label="Email"><i class="fa-solid fa-envelope"></i></a>` : ''}<span class="action-spacer"></span><button class="action-btn favorite" data-action="favorite" aria-label="Toggle favorite"><i class="${contact.isFavorite ? 'fa-solid' : 'fa-regular'} fa-star"></i></button><button class="action-btn emergency" data-action="emergency" aria-label="Toggle emergency"><i class="fa-solid fa-heart-pulse"></i></button><button class="action-btn" data-action="edit" aria-label="Edit contact"><i class="fa-solid fa-pen"></i></button><button class="action-btn" data-action="delete" aria-label="Delete contact"><i class="fa-solid fa-trash"></i></button></div></article>`;
  }
  function render() {
    const query = byId('searchInput').value.trim().toLowerCase();
    const filtered = contacts.filter(contact => [contact.name, contact.phone, contact.email].some(value => (value || '').toLowerCase().includes(query)));
    byId('contactList').innerHTML = filtered.map(renderCard).join('');
    byId('emptyState').hidden = filtered.length !== 0;
    byId('totalCount').textContent = contacts.length;
    byId('favoriteCount').textContent = contacts.filter(c => c.isFavorite).length;
    byId('emergencyCount').textContent = contacts.filter(c => c.isEmergency).length;
    byId('contactTotalText').textContent = contacts.length;
    const favorites = contacts.filter(c => c.isFavorite);
    const emergencies = contacts.filter(c => c.isEmergency);
    byId('favoriteList').innerHTML = favorites.length ? favorites.map(c => renderSideItem(c, 'favorite')).join('') : '<div class="side-empty">No favorites yet</div>';
    byId('emergencyList').innerHTML = emergencies.length ? emergencies.map(c => renderSideItem(c, 'emergency')).join('') : '<div class="side-empty">No emergency contacts</div>';
  }
  function resetForm() {
    form.reset(); form.classList.remove('was-validated'); byId('contactId').value = '';
    photoData = ''; byId('photoPreview').innerHTML = '<i class="fa-solid fa-user"></i>';
    byId('modalTitle').textContent = 'Add New Contact'; byId('saveButton').innerHTML = '<i class="fa-solid fa-check me-2"></i>Save Contact';
  }
  function openAdd() { resetForm(); modal.show(); }
  function editContact(contact) {
    resetForm();
    byId('modalTitle').textContent = 'Edit Contact'; byId('saveButton').innerHTML = '<i class="fa-solid fa-check me-2"></i>Save Changes';
    byId('contactId').value = contact.id;
    byId('fullName').value = contact.name; byId('phone').value = contact.phone; byId('email').value = contact.email || '';
    byId('address').value = contact.address || ''; byId('group').value = contact.group || ''; byId('notes').value = contact.notes || '';
    byId('isFavorite').checked = !!contact.isFavorite; byId('isEmergency').checked = !!contact.isEmergency;
    photoData = contact.photo || '';
    if (photoData) byId('photoPreview').innerHTML = `<img src="${photoData}" alt="Contact photo">`;
    modal.show();
  }
  byId('addContact').addEventListener('click', openAdd);
  byId('searchInput').addEventListener('input', render);
  byId('photoInput').addEventListener('change', event => {
    const file = event.target.files[0]; if (!file) return;
    if (file.size > 1024 * 1024) { Swal.fire({icon:'warning',title:'Photo is too large',text:'Please choose an image smaller than 1 MB.'}); event.target.value = ''; return; }
    const reader = new FileReader(); reader.onload = () => { photoData = reader.result; byId('photoPreview').innerHTML = `<img src="${photoData}" alt="Contact photo">`; }; reader.readAsDataURL(file);
  });
  form.addEventListener('submit', event => {
    event.preventDefault(); event.stopPropagation(); form.classList.add('was-validated');
    if (!form.checkValidity()) return;
    const email = byId('email').value.trim();
    if (email && !byId('email').validity.valid) return;
    const id = byId('contactId').value;
    const existing = contacts.find(c => c.id === id);
    const contact = {id: id || `contact_${Date.now()}_${Math.random().toString(16).slice(2)}`, name:byId('fullName').value.trim(),phone:byId('phone').value.trim(),email,address:byId('address').value.trim(),group:byId('group').value,notes:byId('notes').value.trim(),isFavorite:byId('isFavorite').checked,isEmergency:byId('isEmergency').checked,photo:photoData,createdAt:existing?.createdAt || new Date().toISOString()};
    if (existing) contacts = contacts.map(c => c.id === id ? contact : c); else contacts.unshift(contact);
    saveContacts(); render(); modal.hide();
    Swal.fire({icon:'success',title:existing ? 'Contact updated' : 'Contact added',text:`${contact.name} has been saved.`,timer:1600,showConfirmButton:false});
  });
  byId('contactList').addEventListener('click', async event => {
    const button = event.target.closest('[data-action]'); if (!button) return;
    const card = button.closest('[data-id]'); const contact = contacts.find(c => c.id === card.dataset.id); if (!contact) return;
    const action = button.dataset.action;
    if (action === 'edit') { editContact(contact); return; }
    if (action === 'favorite' || action === 'emergency') {
      const key = action === 'favorite' ? 'isFavorite' : 'isEmergency'; contact[key] = !contact[key]; saveContacts(); render(); return;
    }
    if (action === 'delete') {
      const result = await Swal.fire({icon:'warning',title:'Delete contact?',text:`${contact.name} will be removed from your contacts.`,showCancelButton:true,confirmButtonText:'Delete',cancelButtonText:'Cancel',confirmButtonColor:'#e11d48'});
      if (result.isConfirmed) { contacts = contacts.filter(c => c.id !== contact.id); saveContacts(); render(); Swal.fire({icon:'success',title:'Deleted',text:'The contact was removed.',timer:1400,showConfirmButton:false}); }
    }
  });
  modalElement.addEventListener('hidden.bs.modal', resetForm);
  render();
})();