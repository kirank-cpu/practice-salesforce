// Registers a native Web Component whose UI lives inside a Shadow DOM.
//
// This is deliberately a "hard locator" target: the note input, add button and
// list items are rendered inside an open shadow root, so automation scripts must
// pierce the shadow boundary (e.g. Playwright's default piercing, or
// element.shadowRoot in Selenium) rather than querying the light DOM directly.
class QuickNoteWidget extends HTMLElement {
  constructor() {
    super();
    this.notes = [];
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  addNote(text) {
    const value = String(text || '').trim();
    if (!value) return;
    this.notes = [...this.notes, { id: `n-${Date.now()}`, text: value }];
    this.render();
    // Reflect the count to the light DOM so a coarse assertion is still possible.
    this.setAttribute('data-note-count', String(this.notes.length));
  }

  removeNote(id) {
    this.notes = this.notes.filter((note) => note.id !== id);
    this.render();
    this.setAttribute('data-note-count', String(this.notes.length));
  }

  render() {
    const items = this.notes
      .map(
        (note) => `
          <li class="note" data-testid="shadow-note-${note.id}">
            <span>${escapeHtml(note.text)}</span>
            <button class="remove" data-id="${note.id}" data-testid="shadow-note-remove-${note.id}" aria-label="Remove note">x</button>
          </li>`
      )
      .join('');

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; font-family: inherit; }
        .wrap { display: flex; flex-direction: column; gap: 10px; }
        .row { display: flex; gap: 8px; }
        input {
          flex: 1; padding: 8px 10px; border: 1px solid #c9c9c9;
          border-radius: 6px; font-size: 13px;
        }
        input:focus { outline: 2px solid #0176d3; outline-offset: -1px; }
        button {
          border: none; border-radius: 6px; cursor: pointer; font-size: 13px;
          padding: 8px 12px; background: #0176d3; color: #fff; font-weight: 600;
        }
        ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
        .note {
          display: flex; align-items: center; justify-content: space-between;
          background: #f3f6fb; border-radius: 6px; padding: 6px 10px; font-size: 13px;
        }
        .remove { background: transparent; color: #b71c1c; font-weight: 700; padding: 2px 8px; }
        .empty { color: #6b7280; font-size: 13px; }
      </style>
      <div class="wrap">
        <div class="row">
          <input type="text" placeholder="Add a private note..." data-testid="shadow-note-input" aria-label="Note text" />
          <button type="button" data-testid="shadow-note-add">Add</button>
        </div>
        ${this.notes.length ? `<ul data-testid="shadow-note-list">${items}</ul>` : '<p class="empty" data-testid="shadow-note-empty">No notes yet</p>'}
      </div>
    `;

    const input = this.shadowRoot.querySelector('[data-testid="shadow-note-input"]');
    const addButton = this.shadowRoot.querySelector('[data-testid="shadow-note-add"]');
    addButton.addEventListener('click', () => {
      this.addNote(input.value);
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') this.addNote(input.value);
    });
    this.shadowRoot.querySelectorAll('.remove').forEach((button) => {
      button.addEventListener('click', () => this.removeNote(button.getAttribute('data-id')));
    });
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
  });
}

export function registerWebComponents() {
  if (typeof window !== 'undefined' && !customElements.get('quick-note-widget')) {
    customElements.define('quick-note-widget', QuickNoteWidget);
  }
}
