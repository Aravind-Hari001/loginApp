const API_BASE = 'http://localhost:8000'; 

function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.style.display = message ? 'block' : 'none';
}

function saveToken(token,userName) {
  localStorage.setItem('authToken', token);
  localStorage.setItem('userName', userName);

}
function getToken() {
  return localStorage.getItem('authToken');
}
function getUserName() {
  return localStorage.getItem('userName');
}
function clearToken() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userName');
}

function redirectIfNotAuth() {
  if (!getToken()) {
    window.location.href = 'index.html';
  }
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[m]);
}

// REGISTER PAGE
async function initRegisterPage() {
  const form = document.getElementById('registerForm');
  if (!form) return;
  showError('error', '');

  form.onsubmit = async (e) => {
    e.preventDefault();
    showError('error', '');

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    if (!name || !email || !password) {
      showError('error', 'All fields are required.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_name: name, user_email: email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        showError('error', data.detail || 'Registration failed.');
        return;
      }

      alert('Registration successful! Please login.');
      window.location.href = 'index.html';
    } catch {
      showError('error', 'Network error. Try again later.');
    }
  };

  document.getElementById('toLogin')?.addEventListener('click', () => {
    window.location.href = 'index.html';
  });
}

// LOGIN PAGE
async function initLoginPage() {
  const form = document.getElementById('loginForm');
  if (!form) return;
  showError('error', '');

  form.onsubmit = async (e) => {
    e.preventDefault();
    showError('error', '');

    const email = form.email.value.trim();
    const password = form.password.value;

    if (!email || !password) {
      showError('error', 'Email and password are required.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_email: email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        showError('error', data.detail || 'Login failed.');
        return;
      }

      saveToken(data.access_token,data.userName);
      window.location.href = 'notes-app.html';
    } catch {
      showError('error', 'Network error. Try again later.');
    }
  };

  document.getElementById('toRegister')?.addEventListener('click', () => {
    window.location.href = 'register.html';
  });
}

// NOTES PAGE
async function initNotesPage() {
  const token = getToken();
  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  const logoutBtn = document.getElementById('logoutBtn');
  const notesList = document.getElementById('notesList');
  const addNoteForm = document.getElementById('addNoteForm');
  const errorDiv = document.getElementById('noteError');
  const welcomeEl = document.getElementById('welcomeUser');

  showError('noteError', '');

  logoutBtn?.addEventListener('click', () => {
    clearToken();
    window.location.href = 'index.html';
  });

  function handleUnauthorized(res) {
    if (res.status === 401) {
      clearToken();
      window.location.href = 'index.html';
    }
  }

  async function fetchUserDetails() {
    let userName=getUserName();
    welcomeEl.textContent = `Welcome ${ userName!='undefined'? userName: ""}!`;
  }

  async function fetchNotes() {
    try {
      const res = await fetch(`${API_BASE}/notes`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!res.ok) {
        handleUnauthorized(res);
        throw new Error('Failed to fetch notes');
      }

      const notes = await res.json();
      renderNotes(notes);
    } catch {
      showError('noteError', 'Could not load notes. Try refreshing.');
    }
  }

  function renderNotes(notes) {
    if (!notes || notes.length === 0) {
      notesList.innerHTML = '<tr><td colspan="3">No notes yet. Add some!</td></tr>';
      return;
    }

    notesList.innerHTML = notes.map(note => `
      <tr class="note" data-id="${note.note_id}">
        <td>${escapeHTML(note.note_title)}</td>
        <td>${escapeHTML(note.note_content)}</td>
        <td>
          <button class="edit-note-btn btn small-btn">Edit</button>
          <button class="delete-note-btn btn small-btn">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  addNoteForm.onsubmit = async (e) => {
    e.preventDefault();
    showError('noteError', '');

    const noteId = addNoteForm.note_id?.value;
    const title = addNoteForm.title.value.trim();
    const content = addNoteForm.content.value.trim();

    if (!title || !content) {
      showError('noteError', 'Title and content cannot be empty.');
      return;
    }

    const method = noteId ? 'PUT' : 'POST';
    const endpoint = noteId ? `${API_BASE}/notes/${noteId}` : `${API_BASE}/notes`;

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ note_title: title, note_content: content }),
      });

      if (!res.ok) {
        handleUnauthorized(res);
        throw new Error('Note save failed');
      }

      document.getElementById('noteModal')?.classList.add('hidden');
      document.querySelector('.cover-back').classList.add('hidden');

      addNoteForm.reset();
      await fetchNotes();
    } catch {
      showError('noteError', 'Failed to save note. Try again.');
    }
  };

  notesList?.addEventListener('click', async (e) => {
    const noteRow = e.target.closest('.note');
    const noteId = noteRow?.getAttribute('data-id');
    if (!noteId) return;

    if (e.target.classList.contains('delete-note-btn')) {
      try {
        const res = await fetch(`${API_BASE}/notes/${noteId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        });

        if (!res.ok) {
          handleUnauthorized(res);
          throw new Error('Delete failed');
        }

        await fetchNotes();
      } catch {
        showError('noteError', 'Failed to delete note.');
      }
    }

    if (e.target.classList.contains('edit-note-btn')) {
      const title = noteRow.querySelector('td:nth-child(1)').textContent;
      const content = noteRow.querySelector('td:nth-child(2)').textContent;
      openEditForm({ note_id: noteId, note_title: title, note_content: content });
      document.querySelector('.cover-back').classList.remove('hidden');
    }
  });

  // MODAL HANDLING
  document.getElementById('toggleAddBtn')?.addEventListener('click', () => {
    document.getElementById('noteModal')?.classList.remove('hidden');
    document.getElementById('formHeading').textContent = "Add a new note";
    addNoteForm.reset();
    document.querySelector('[name="note_id"]').value = '';
    document.querySelector('.cover-back').classList.remove('hidden');
  });

  document.getElementById('closeModal')?.addEventListener('click', () => {
    document.getElementById('noteModal')?.classList.add('hidden');
    document.querySelector('.cover-back').classList.add('hidden');
  });

  fetchUserDetails();
  fetchNotes();
}

function openEditForm(note) {
  document.getElementById('noteModal')?.classList.remove('hidden');
  document.getElementById('formHeading').textContent = "Edit Note";
  document.querySelector('[name="note_id"]').value = note.note_id;
  document.querySelector('[name="title"]').value = note.note_title;
  document.querySelector('[name="content"]').value = note.note_content;
}
