const noteKey = 'kj-os.notepad';
const reminderKey = 'kj-os.reminders';
const stickyKey = 'kj-os.stickies';
const stickyChanged = 'sticky-notes-changed';
const stickyLimit = 3;
const formatDate = new Intl.DateTimeFormat(undefined, {dateStyle:'medium'});

export const utilityMarkup = {
  notepad: `<form class="utility-form">
    <label for="note-text">Your notes</label>
    <textarea id="note-text" rows="9" maxlength="20000" placeholder="Write something…"></textarea>
    <div class="utility-actions">
      <button class="classic primary" type="submit">Save note</button>
      <button class="classic" type="button" data-pin-note>Pin to wallpaper</button>
      <span>Saved in this browser</span>
    </div>
    <p class="utility-status" role="status"></p>
  </form>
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
  reminders: `<form class="utility-form">
    <label>Reminder<input name="reminder" required maxlength="140" placeholder="What do you need to do?"></label>
    <div class="utility-actions">
      <label>Due date (optional)<input name="due" type="date"></label>
      <button class="classic primary" type="submit">Add reminder</button>
    </div>
    <p class="utility-status" role="status"></p>
  </form>
  <ul class="reminder-list" aria-label="Reminder checklist"></ul>
  <p class="reminder-empty">Your checklist is empty.</p>`,
  bin: `<ul class="reminder-list bin-list" aria-label="Pinned notes"></ul>
    <p class="bin-empty">There are no pinned notes to remove.</p>
    <p class="utility-status" role="status"></p>`
};

function connectNotepad(el) {
  const field = el.querySelector('textarea');
  const status = el.querySelector('[role=status]');
  try { field.value = localStorage.getItem(noteKey) ?? ''; }
  catch { status.textContent = 'Saved notes are unavailable in this browser.'; }

  el.querySelector('form').addEventListener('submit', event => {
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
      if (notes.some(note => note.text === text)) {
        status.textContent = 'This note is already pinned.';
      } else if (notes.length >= stickyLimit) {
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
  const notes = JSON.parse(localStorage.getItem(stickyKey) ?? '[]');
  return Array.isArray(notes) ? notes.slice(0, stickyLimit) : [];
}

function writeStickies(notes) {
  localStorage.setItem(stickyKey, JSON.stringify(notes));
  document.dispatchEvent(new Event(stickyChanged));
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

export function connectStickyNotes(desktop) {
  const board = desktop.querySelector('.pinned-notes');
  const sample = desktop.querySelector('.sticky-sample');
  const bin = desktop.querySelector('.launcher[data-open=bin]');
  let draggedNote;

  onStickiesChanged(notes => {
    sample.hidden = notes.length > 0;
    board.replaceChildren();
    for (const note of notes) {
      const card = document.createElement('article');
      card.className = 'sticky-card';
      card.dataset.note = note.id;
      const [first, ...rest] = note.text.split('\n');
      const title = document.createElement('strong');
      title.textContent = rest.length ? first : 'Sticky note';
      const body = document.createElement('p');
      body.textContent = rest.length ? rest.join('\n') : note.text;
      card.append(title, body);
      board.append(card);
    }
  });
  board.addEventListener('pointerdown', event => {
    const card = event.target.closest('[data-note]');
    if (!card || draggedNote || event.button !== 0 || event.pointerType !== 'mouse') return;
    event.preventDefault();
    draggedNote = {card, pointer:event.pointerId, x:event.clientX, y:event.clientY};
    board.setPointerCapture(event.pointerId);
  });
  board.addEventListener('pointermove', event => {
    if (draggedNote?.pointer !== event.pointerId) return;
    const x = event.clientX - draggedNote.x;
    const y = event.clientY - draggedNote.y;
    draggedNote.card.style.transform = `translate(${x}px,${y}px)`;
    bin.classList.toggle('drop-ready', overBin(event));
  });
  function overBin(event) {
    const {left, top, right, bottom} = bin.getBoundingClientRect();
    return event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
  }
  function stopDrag(event) {
    if (draggedNote?.pointer !== event.pointerId) return;
    const {card} = draggedNote;
    draggedNote = null;
    card.style.transform = '';
    bin.classList.remove('drop-ready');
    if (event.type !== 'pointerup' || !overBin(event)) return;
    try { writeStickies(readStickies().filter(note => note.id !== card.dataset.note)); }
    catch { bin.focus(); }
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) board.addEventListener(event, stopDrag);
}

function connectBin(el) {
  const list = el.querySelector('.bin-list');
  const empty = el.querySelector('.bin-empty');
  const status = el.querySelector('[role=status]');
  onStickiesChanged(notes => {
    empty.hidden = notes.length > 0;
    list.replaceChildren();
    for (const note of notes) {
      const row = document.createElement('li');
      row.className = 'reminder-row';
      const text = document.createElement('span');
      text.className = 'bin-note';
      text.textContent = note.text;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'classic';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        try {
          writeStickies(readStickies().filter(entry => entry.id !== note.id));
          (list.querySelector('button') ?? el).focus();
          status.textContent = 'Sticky note removed from the wallpaper.';
        } catch {
          status.textContent = 'Could not remove the note.';
        }
      });
      row.append(text, remove);
      list.append(row);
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
  const status = form.querySelector('[role=status]');
  const empty = el.querySelector('.reminder-empty');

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
    empty.hidden = reminders.length > 0;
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
  catch { status.textContent = 'Saved reminders are unavailable in this browser.'; }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = form.elements.reminder.value.trim();
    if (!text) {
      status.textContent = 'Enter a reminder first.';
      return;
    }
    const reminder = {id:crypto.randomUUID(), text, due:form.elements.due.value, done:false};
    if (changeList(reminders => [...reminders, reminder])) {
      form.reset();
      form.elements.reminder.focus();
      status.textContent = 'Reminder added.';
    }
  });

  list.addEventListener('change', event => {
    const checkbox = event.target;
    const id = checkbox.closest('.reminder-row').dataset.id;
    const updated = changeList(reminders => reminders.map(reminder =>
      reminder.id === id ? {...reminder, done:checkbox.checked} : reminder));
    if (updated) {
      (list.querySelector(`[data-id="${id}"] input`) ?? form.elements.reminder).focus();
      status.textContent = checkbox.checked ? 'Reminder completed.' : 'Reminder reopened.';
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
      status.textContent = 'Reminder removed.';
    }
  });
}

export function connectUtility(id, el) {
  if (id === 'notepad') connectNotepad(el);
  else if (id === 'reminders') connectReminders(el);
  else if (id === 'bin') connectBin(el);
}
