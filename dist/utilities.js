import {connectMobileDragging, placeMobileItem} from './desktop-drag.js?v=mobile-drags';

const noteKey = 'kj-os.notepad';
const reminderKey = 'kj-os.reminders';
const stickyKey = 'kj-os.stickies';
const stickyChanged = 'sticky-notes-changed';
const stickyLimit = 3;
const defaultSticky = {id:'currently-tinkering', text:'Currently tinkering\nAI tools, apps & everyday ideas.'};
const formatDate = new Intl.DateTimeFormat(undefined, {dateStyle:'medium'});

export const utilityMarkup = {
  notepad: `<form class="notepad-editor">
    <div class="editor-toolbar">
      <button class="editor-save" type="submit" title="Save locally (Ctrl+Enter or Cmd+Enter)" aria-keyshortcuts="Control+Enter Meta+Enter Control+s Meta+s">Save</button>
      <button type="button" data-pin-note title="Pin a copy of this note to the wallpaper">Pin as sticky</button>
    </div>
    <textarea id="note-text" aria-label="Note text" aria-describedby="note-shortcut" rows="9" maxlength="20000" placeholder="Start typing…" spellcheck="false"></textarea>
    <div class="editor-status">
      <span data-caret>Ln 1, Col 1</span><span data-note-count>0 characters</span>
      <span id="note-shortcut">Ctrl/⌘ + Enter to save</span><span role="status">Saved in this browser</span>
    </div>
  </form>
  <div class="mobile-note-overview">
    <div class="mobile-note-list" aria-label="Pinned notes"></div>
    <button class="mobile-new-note" type="button"><span aria-hidden="true">+</span> New note</button>
  </div>
  <details class="feedback-section">
    <summary>Send private feedback to Kai Jian</summary>
    <form class="utility-form feedback-form">
      <label>Message<textarea name="message" required maxlength="2000" rows="4"></textarea></label>
      <label>Email for a reply (optional)<input name="email" type="email" maxlength="254" autocomplete="email"></label>
      <div class="feedback-extra" aria-hidden="true" inert><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="utility-actions"><button class="classic" type="submit">Send feedback</button></div>
      <p class="utility-status" role="status"></p>
    </form>
  </details>`,
  reminders: `<section class="todo-sheet">
    <header class="todo-heading"><h2>To Do</h2><span data-todo-count aria-label="Items left">0</span></header>
    <ul class="reminder-list" aria-label="To-do checklist"></ul>
    <div class="todo-entry">
      <form>
        <span class="todo-circle" aria-hidden="true"></span>
        <input name="reminder" aria-label="New to-do" maxlength="140" placeholder="New to-do" enterkeyhint="done">
        <button type="submit" title="Add to-do" aria-label="Add to-do">＋</button>
      </form>
    </div>
    <p class="utility-status" role="status"></p>
  </section>`,
  bin: `<div class="bin-toolbar"><button type="button" class="classic" data-empty-bin>Empty Recycle Bin</button></div>
    <table class="bin-table"><thead><tr><th scope="col">Name</th><th scope="col">Date deleted</th><th scope="col">Action</th></tr></thead><tbody></tbody></table>
    <p class="bin-empty">The Recycle Bin is empty.</p>
    <details class="bin-wallpaper"><summary>Notes on wallpaper</summary><ul class="bin-pinned" aria-label="Notes on wallpaper"></ul></details>
    <p class="bin-status" role="status"></p>`
};

function connectNotepad(el) {
  const field = el.querySelector('textarea');
  const editor = el.querySelector('.notepad-editor');
  const status = editor.querySelector('[role=status]');
  const caret = editor.querySelector('[data-caret]');
  const count = editor.querySelector('[data-note-count]');
  const noteList = el.querySelector('.mobile-note-list');
  onStickiesChanged(notes => {
    noteList.replaceChildren(...visibleNotes(notes).map(note => {
      const card = document.createElement('article');
      card.className = 'mobile-note';
      const title = document.createElement('strong');
      const body = document.createElement('small');
      fillNotePreview(title, body, note);
      card.append(title, body);
      return card;
    }));
  });
  el.querySelector('.mobile-new-note').addEventListener('click', () => {
    el.classList.add('mobile-note-editing');
    field.focus();
  });
  try { field.value = localStorage.getItem(noteKey) ?? ''; }
  catch { status.textContent = 'Saved notes are unavailable in this browser.'; }

  function updateStats() {
    const lines = field.value.slice(0, field.selectionEnd).split('\n');
    caret.textContent = `Ln ${lines.length}, Col ${lines.at(-1).length + 1}`;
    count.textContent = `${field.value.length} characters`;
  }
  updateStats();
  field.addEventListener('input', () => {
    updateStats();
    status.textContent = 'Unsaved changes';
  });
  for (const event of ['select', 'keyup', 'click']) field.addEventListener(event, updateStats);
  editor.addEventListener('keydown', event => {
    if (event.isComposing || !(event.ctrlKey || event.metaKey)) return;
    if (event.key === 'Enter' || event.key.toLowerCase() === 's') {
      event.preventDefault();
      editor.requestSubmit();
    }
  });
  editor.addEventListener('submit', event => {
    event.preventDefault();
    try {
      localStorage.setItem(noteKey, field.value);
      status.textContent = 'Note saved.';
    } catch {
      status.textContent = 'Could not save. Keep a copy of your note.';
    }
  });
  el.querySelector('[data-pin-note]').addEventListener('click', () => {
    const text = field.value.trim();
    if (!text) {
      status.textContent = 'Write a note to pin first.';
      field.focus();
      return;
    }
    try {
      const notes = readStickies();
      const pinned = visibleNotes(notes);
      if (pinned.some(note => note.text === text)) {
        status.textContent = 'This note is already pinned.';
      } else if (pinned.length >= stickyLimit) {
        status.textContent = 'All three spots are full. Use the bin to remove a pinned note.';
      } else {
        writeStickies([...notes, {id:crypto.randomUUID(), text}]);
        status.textContent = 'Note pinned to the wallpaper.';
      }
    } catch {
      status.textContent = 'Could not pin the note in this browser.';
    }
  });
  connectFeedback(el.querySelector('.feedback-form'));
}

function connectFeedback(form) {
  const send = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    send.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch('/api/feedback', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error ?? 'Could not send your feedback. Your draft is still here.';
      } else {
        form.reset();
        status.textContent = 'Feedback sent. Thank you!';
      }
    } catch {
      status.textContent = 'Could not send your feedback. Your draft is still here.';
    } finally {
      send.disabled = false;
    }
  });
}

function readStickies() {
  const saved = localStorage.getItem(stickyKey);
  if (saved === null) return [defaultSticky];
  const notes = JSON.parse(saved);
  return Array.isArray(notes) ? notes : [];
}

function writeStickies(notes) {
  localStorage.setItem(stickyKey, JSON.stringify(notes));
  document.dispatchEvent(new Event(stickyChanged));
}

function trashSticky(id) {
  writeStickies(readStickies().map(note => note.id === id ? {...note, deletedAt:Date.now()} : note));
}

function onStickiesChanged(render) {
  function refresh() {
    try { render(readStickies()); }
    catch { render([]); }
  }
  document.addEventListener(stickyChanged, refresh);
  window.addEventListener('storage', event => {
    if (event.key === stickyKey || event.key === null) refresh();
  });
  refresh();
}

function visibleNotes(notes) {
  return notes.filter(note => !note.deletedAt);
}

function fillNotePreview(title, body, note) {
  const [first, ...rest] = note.text.split('\n');
  title.textContent = rest.length ? first : 'Sticky note';
  body.textContent = rest.length ? rest.join('\n') : note.text;
}

function notePosition(rect, bounds) {
  const percent = (offset, available) => 100 * Math.min(1, Math.max(0, offset / Math.max(1,available)));
  return {
    x:percent(rect.left - bounds.left, bounds.width - rect.width),
    y:percent(rect.top - bounds.top, bounds.height - rect.height)
  };
}

export function connectStickyNotes(desktop, mobile) {
  const board = desktop.querySelector('.pinned-notes');
  const placed = desktop.querySelector('.placed-notes');
  const widget = desktop.querySelector('.mobile-sticky');
  const widgetSlot = widget.parentElement;
  const widgetPage = widget.closest('.mobile-page');
  const bin = desktop.querySelector('.launcher[data-open=bin]');
  let draggedNote;
  let widgetNote;

  function fitWidget() {
    const position = widgetNote?.mobilePosition;
    if (!position) {
      widget.style.removeProperty('--mobile-drag-x');
      widget.style.removeProperty('--mobile-drag-y');
      return;
    }
    if (!mobile.matches || !widget.offsetWidth) return;
    const bounds = widgetPage.getBoundingClientRect();
    placeMobileItem(widget, bounds, bounds.left + (bounds.width - widget.offsetWidth) * position.x / 100,
      bounds.top + (bounds.height - widget.offsetHeight) * position.y / 100);
  }
  new ResizeObserver(fitWidget).observe(widgetPage);
  widget.querySelector('[data-trash-sticky]').addEventListener('click', () => {
    if (!widgetNote) return;
    try { trashSticky(widgetNote.id); }
    catch { widget.querySelector('[data-trash-sticky]').focus(); }
  });
  connectMobileDragging({
    root:widgetPage, mobile, selector:'.mobile-sticky',
    boundsFor:() => widgetPage.getBoundingClientRect(),
    onDrop(item, bounds) {
      if (!widgetNote) return;
      const mobilePosition = notePosition(item.getBoundingClientRect(), bounds);
      try {
        writeStickies(readStickies().map(note => note.id === widgetNote.id ? {...note, mobilePosition} : note));
      } catch { fitWidget(); }
    }
  });

  onStickiesChanged(notes => {
    const pinned = visibleNotes(notes);
    widgetNote = pinned.at(-1);
    widgetSlot.hidden = !widgetNote;
    if (widgetNote) fillNotePreview(widget.querySelector('strong'), widget.querySelector('small'), widgetNote);
    fitWidget();
    board.replaceChildren();
    placed.replaceChildren();
    for (const note of pinned) {
      const card = document.createElement('article');
      card.className = 'sticky-card';
      card.dataset.note = note.id;
      const title = document.createElement('strong');
      const body = document.createElement('p');
      fillNotePreview(title, body, note);
      card.append(title, body);
      if (note.position) {
        card.style.setProperty('--note-x', note.position.x + '%');
        card.style.setProperty('--note-y', note.position.y + '%');
        placed.append(card);
      } else board.append(card);
    }
  });
  desktop.addEventListener('pointerdown', event => {
    const card = event.target.closest('[data-note]');
    if (!card || draggedNote || event.button !== 0 || mobile.matches) return;
    event.preventDefault();
    draggedNote = {card, pointer:event.pointerId, x:event.clientX, y:event.clientY, moved:false};
    desktop.setPointerCapture(event.pointerId);
  });
  desktop.addEventListener('pointermove', event => {
    if (draggedNote?.pointer !== event.pointerId) return;
    const x = event.clientX - draggedNote.x;
    const y = event.clientY - draggedNote.y;
    if (!draggedNote.moved && Math.hypot(x,y) < 4) return;
    draggedNote.moved = true;
    desktop.classList.add('holding-sticky');
    draggedNote.card.style.setProperty('--drag-x', x + 'px');
    draggedNote.card.style.setProperty('--drag-y', y + 'px');
    bin.classList.toggle('drop-ready', overBin(event));
  });
  function overBin(event) {
    const {left, top, right, bottom} = bin.getBoundingClientRect();
    return event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
  }
  function stopDrag(event) {
    if (draggedNote?.pointer !== event.pointerId) return;
    const {card, moved} = draggedNote;
    const dropped = card.getBoundingClientRect();
    draggedNote = null;
    desktop.classList.remove('holding-sticky');
    card.style.removeProperty('--drag-x');
    card.style.removeProperty('--drag-y');
    bin.classList.remove('drop-ready');
    if (event.type !== 'pointerup' || !moved) return;
    try {
      if (overBin(event)) {
        trashSticky(card.dataset.note);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          bin.querySelector('img').animate(
            [{transform:'translateY(-5px) scale(1.12)'}, {transform:'translateY(2px) scale(.86,1.04)'}, {transform:'translateY(-6px) scale(1.07)'}, {transform:'none'}],
            {duration:340, easing:'ease-out'}
          );
        }
      } else {
        const position = notePosition(dropped, desktop.getBoundingClientRect());
        writeStickies(readStickies().map(note => note.id === card.dataset.note ? {...note, position} : note));
      }
    } catch { card.focus(); }
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) desktop.addEventListener(event, stopDrag);
}

function connectBin(el) {
  const table = el.querySelector('.bin-table tbody');
  const empty = el.querySelector('.bin-empty');
  const wallpaper = el.querySelector('.bin-wallpaper');
  const list = el.querySelector('.bin-pinned');
  const clear = el.querySelector('[data-empty-bin]');
  const status = el.querySelector('[role=status]');

  function action(label, handle) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'classic';
    button.textContent = label;
    button.addEventListener('click', () => {
      try {
        status.textContent = handle();
        (table.querySelector('button') ?? (clear.disabled ? el : clear)).focus();
      } catch {
        status.textContent = 'Could not update the Recycle Bin.';
      }
    });
    return button;
  }

  onStickiesChanged(notes => {
    const deleted = notes.filter(note => note.deletedAt).sort((a,b) => b.deletedAt - a.deletedAt);
    const pinned = notes.filter(note => !note.deletedAt);
    clear.disabled = deleted.length === 0;
    empty.hidden = deleted.length > 0;
    wallpaper.hidden = pinned.length === 0;
    table.replaceChildren();
    list.replaceChildren();
    for (const note of deleted) {
      const row = table.insertRow();
      const name = row.insertCell();
      name.className = 'bin-name';
      name.textContent = note.text.split('\n')[0];
      name.title = note.text;
      row.insertCell().textContent = formatDate.format(note.deletedAt);
      const restore = action('Restore', () => {
        const current = readStickies();
        if (current.filter(entry => !entry.deletedAt).length >= stickyLimit) {
          return 'All three wallpaper spots are full.';
        }
        writeStickies(current.map(entry => entry.id === note.id ? {...entry, deletedAt:null} : entry));
        return 'Sticky note restored to the wallpaper.';
      });
      row.insertCell().append(restore);
    }
    for (const note of pinned) {
      const row = document.createElement('li');
      const text = document.createElement('span');
      text.textContent = note.text;
      row.append(text, action('Move to bin', () => {
        trashSticky(note.id);
        return 'Sticky note moved to the Recycle Bin.';
      }));
      list.append(row);
    }
  });
  clear.addEventListener('click', () => {
    if (!confirm('Permanently delete the sticky notes in the Recycle Bin?')) return;
    try {
      writeStickies(readStickies().filter(note => !note.deletedAt));
      status.textContent = 'Recycle Bin emptied.';
      el.focus();
    } catch {
      status.textContent = 'Could not empty the Recycle Bin.';
    }
  });
}

function readReminders() {
  const saved = JSON.parse(localStorage.getItem(reminderKey) ?? '[]');
  return Array.isArray(saved) ? saved : [];
}

function connectReminders(el) {
  const list = el.querySelector('.reminder-list');
  const form = el.querySelector('form');
  const input = form.elements.reminder;
  const status = el.querySelector('[role=status]');
  const remaining = el.querySelector('[data-todo-count]');

  function changeList(update) {
    try {
      const reminders = update(readReminders());
      localStorage.setItem(reminderKey, JSON.stringify(reminders));
      render(reminders);
      return true;
    } catch {
      status.textContent = 'Could not save the checklist in this browser.';
      return false;
    }
  }

  function render(reminders) {
    list.replaceChildren();
    remaining.textContent = String(reminders.filter(item => !item.done).length);
    for (const reminder of reminders) {
      const row = document.createElement('li');
      row.className = 'reminder-row';
      row.dataset.id = reminder.id;
      row.innerHTML = '<label><input type="checkbox"><span class="reminder-copy"></span></label><button type="button" class="classic" data-remove>×</button>';
      row.classList.toggle('completed', reminder.done);
      row.querySelector('input').checked = reminder.done;
      const copy = row.querySelector('.reminder-copy');
      copy.textContent = reminder.text;
      if (reminder.due) {
        const date = document.createElement('time');
        date.dateTime = reminder.due;
        date.textContent = formatDate.format(new Date(reminder.due + 'T12:00:00'));
        copy.append(date);
      }
      row.querySelector('button').setAttribute('aria-label', 'Remove ' + reminder.text);
      list.append(row);
    }
  }

  try { render(readReminders()); }
  catch { status.textContent = 'Saved to-dos are unavailable in this browser.'; }

  el.querySelector('.todo-entry').addEventListener('click', event => {
    if (!event.target.closest('button')) input.focus();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.focus();
      return;
    }
    const reminder = {id:crypto.randomUUID(), text, done:false};
    if (changeList(reminders => [...reminders, reminder])) {
      form.reset();
      input.focus();
      status.textContent = 'To-do added.';
    }
  });

  list.addEventListener('change', event => {
    const checkbox = event.target;
    const id = checkbox.closest('.reminder-row').dataset.id;
    const updated = changeList(reminders => reminders.map(reminder =>
      reminder.id === id ? {...reminder, done:checkbox.checked} : reminder));
    if (updated) {
      (list.querySelector(`[data-id="${id}"] input`) ?? form.elements.reminder).focus();
      status.textContent = checkbox.checked ? 'To-do completed.' : 'To-do reopened.';
    } else checkbox.checked = !checkbox.checked;
  });
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    const row = button.closest('.reminder-row');
    const next = (row.nextElementSibling ?? row.previousElementSibling)?.dataset.id;
    if (changeList(reminders => reminders.filter(reminder => reminder.id !== row.dataset.id))) {
      const focusTarget = (next && list.querySelector(`[data-id="${next}"] button`)) || form.elements.reminder;
      focusTarget.focus();
      status.textContent = 'To-do removed.';
    }
  });
}

export function connectUtility(id, el) {
  if (id === 'notepad') connectNotepad(el);
  else if (id === 'reminders') connectReminders(el);
  else if (id === 'bin') connectBin(el);
}
