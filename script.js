// ─────────────────────────────────────────────────────────
// Contact Management — script.js
// ─────────────────────────────────────────────────────────

// ── DOM References ────────────────────────────────────────
const form        = document.getElementById("contact-form");
const nameInput   = document.getElementById("name");
const emailInput  = document.getElementById("email");
const phoneInput  = document.getElementById("phone");
const editIndex   = document.getElementById("edit-index");
const submitBtn   = document.getElementById("submit-btn");
const cancelBtn   = document.getElementById("cancel-btn");
const formTitle   = document.getElementById("form-title");
const contactList = document.getElementById("contact-list");
const emptyMsg    = document.getElementById("empty-msg");
const countBadge  = document.getElementById("contact-count");

// ── Local Storage Key ──────────────────────────────────────
const STORAGE_KEY = "contacts";

// ─────────────────────────────────────────────────────────
// Utility: Read contacts array from localStorage.
// Returns an empty array if nothing has been saved yet.
// ─────────────────────────────────────────────────────────
function getContacts() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// ─────────────────────────────────────────────────────────
// Utility: Persist the contacts array to localStorage.
// ─────────────────────────────────────────────────────────
function saveContacts(contacts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

// ─────────────────────────────────────────────────────────
// Utility: Show or clear an inline validation error.
//   fieldId  – id of the input element
//   message  – error text; pass "" to clear
// ─────────────────────────────────────────────────────────
function setError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}-error`);
  if (message) {
    input.classList.add("invalid");
    errorEl.textContent = message;
  } else {
    input.classList.remove("invalid");
    errorEl.textContent = "";
  }
}

// ─────────────────────────────────────────────────────────
// Utility: Clear all inline errors and remove invalid class.
// ─────────────────────────────────────────────────────────
function clearErrors() {
  ["name", "email", "phone"].forEach((id) => setError(id, ""));
}

// ─────────────────────────────────────────────────────────
// Utility: Validate form fields.
// Returns true if all fields are valid, false otherwise.
// ─────────────────────────────────────────────────────────
function validateForm() {
  let valid = true;

  const name  = nameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();

  // Name — must not be empty
  if (!name) {
    setError("name", "Name is required.");
    valid = false;
  } else {
    setError("name", "");
  }

  // Email — must not be empty and must look like an email
  if (!email) {
    setError("email", "Email is required.");
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("email", "Enter a valid email address.");
    valid = false;
  } else {
    setError("email", "");
  }

  // Phone — must not be empty and must contain only digits
  if (!phone) {
    setError("phone", "Phone number is required.");
    valid = false;
  } else if (!/^\d+$/.test(phone)) {
    setError("phone", "Enter a valid phone number (digits only).");
    valid = false;
  } else {
    setError("phone", "");
  }

  return valid;
}

// ─────────────────────────────────────────────────────────
// addContact()
// Handles form submission for both adding a new contact
// and saving edits to an existing contact.
// ─────────────────────────────────────────────────────────
function addContact(event) {
  event.preventDefault(); // stop native form submission

  if (!validateForm()) return; // abort if fields are invalid

  const contacts = getContacts();
  const index    = parseInt(editIndex.value, 10);

  const contact = {
    name  : nameInput.value.trim(),
    email : emailInput.value.trim(),
    phone : phoneInput.value.trim(),
  };

  if (index === -1) {
    // ── New contact ──────────────────────────────────────
    contacts.push(contact);
  } else {
    // ── Updating an existing contact ─────────────────────
    contacts[index] = contact;
    resetFormToAddMode(); // restore the form to "add" mode
  }

  saveContacts(contacts);
  clearFormFields();
  displayContacts();
}

// ─────────────────────────────────────────────────────────
// displayContacts()
// Reads the contacts array from localStorage and renders
// each contact as a card in the #contact-list container.
// ─────────────────────────────────────────────────────────
function displayContacts() {
  const contacts = getContacts();

  // Update the count badge
  countBadge.textContent = contacts.length;

  // Show or hide the "no contacts" placeholder
  emptyMsg.style.display = contacts.length === 0 ? "block" : "none";

  // Clear the list before re-rendering
  contactList.innerHTML = "";

  contacts.forEach((contact, index) => {
    const card = document.createElement("div");
    card.className = "contact-card";
    card.innerHTML = `
      <div class="contact-info">
        <p class="contact-name">${escapeHTML(contact.name)}</p>
        <p class="contact-detail"><span>Email:</span> ${escapeHTML(contact.email)}</p>
        <p class="contact-detail"><span>Phone:</span> ${escapeHTML(contact.phone)}</p>
      </div>
      <div class="card-actions">
        <button class="btn-edit"   onclick="editContact(${index})">Edit</button>
        <button class="btn-delete" onclick="deleteContact(${index})">Delete</button>
      </div>
    `;
    contactList.appendChild(card);
  });
}

// ─────────────────────────────────────────────────────────
// deleteContact(index)
// Removes the contact at the given index from the array,
// persists the change, and re-renders the list.
// ─────────────────────────────────────────────────────────
function deleteContact(index) {
  const contacts = getContacts();

  // If we are currently editing the contact being deleted,
  // reset the form to "add" mode first.
  if (parseInt(editIndex.value, 10) === index) {
    resetFormToAddMode();
    clearFormFields();
  }

  contacts.splice(index, 1); // remove one element at index
  saveContacts(contacts);
  displayContacts();
}

// ─────────────────────────────────────────────────────────
// editContact(index)
// Populates the form with the selected contact's data so
// the user can make changes. Switches the form to "edit"
// mode by updating the hidden edit-index field and button
// labels.
// ─────────────────────────────────────────────────────────
function editContact(index) {
  const contacts = getContacts();
  const contact  = contacts[index];

  // Populate the form fields
  nameInput.value  = contact.name;
  emailInput.value = contact.email;
  phoneInput.value = contact.phone;

  // Record which contact is being edited
  editIndex.value = index;

  // Switch UI to "edit" mode
  formTitle.textContent  = "Edit Contact";
  submitBtn.textContent  = "Save Changes";
  cancelBtn.classList.remove("hidden");

  clearErrors(); // remove any lingering validation messages

  // Scroll to the form so the user sees it immediately
  form.scrollIntoView({ behavior: "smooth", block: "start" });
  nameInput.focus();
}

// ─────────────────────────────────────────────────────────
// cancelEdit()
// Discards the current edit and resets the form back to
// "add" mode without making any changes to the data.
// Called by the Cancel button's onclick attribute.
// ─────────────────────────────────────────────────────────
function cancelEdit() {
  resetFormToAddMode();
  clearFormFields();
}

// ─────────────────────────────────────────────────────────
// Helper: resetFormToAddMode()
// Restores form labels / buttons to their default state.
// ─────────────────────────────────────────────────────────
function resetFormToAddMode() {
  editIndex.value        = "-1";
  formTitle.textContent  = "Add New Contact";
  submitBtn.textContent  = "Add Contact";
  cancelBtn.classList.add("hidden");
}

// ─────────────────────────────────────────────────────────
// Helper: clearFormFields()
// Empties all input fields and removes validation styles.
// ─────────────────────────────────────────────────────────
function clearFormFields() {
  nameInput.value  = "";
  emailInput.value = "";
  phoneInput.value = "";
  clearErrors();
}

// ─────────────────────────────────────────────────────────
// Helper: escapeHTML(str)
// Prevents XSS by converting special characters to their
// HTML entity equivalents before injecting into innerHTML.
// ─────────────────────────────────────────────────────────
function escapeHTML(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ── Event Listeners ───────────────────────────────────────
// Attach the form's submit event to addContact().
form.addEventListener("submit", addContact);

// ── Initialise ────────────────────────────────────────────
// Render any contacts saved in localStorage on page load.
displayContacts();
