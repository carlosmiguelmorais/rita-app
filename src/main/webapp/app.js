/*
 * Rita App - a simple task list written in plain JavaScript.
 * Tasks are kept in localStorage so they survive page reloads.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'ritaapp.tasks';

  const EMPTY_MESSAGES = {
    all: 'No tasks yet. Add one above!',
    active: 'Nothing left to do. Nice work!',
    completed: 'No completed tasks yet.'
  };

  // ----- DOM references -----
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const list = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const countEl = document.getElementById('task-count');
  const clearBtn = document.getElementById('clear-completed');
  const filterButtons = document.querySelectorAll('.filter');

  // ----- State -----
  let tasks = loadTasks();
  let currentFilter = 'all';

  // ----- Persistence -----
  function loadTasks() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!Array.isArray(data)) {
        return [];
      }
      return data.filter((t) => t && typeof t.id === 'string' && typeof t.text === 'string');
    } catch (err) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      // Storage may be unavailable (e.g. private browsing); the app still works in memory.
      console.warn('Could not save tasks:', err);
    }
  }

  // ----- Actions -----
  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function addTask(text) {
    tasks.push({ id: createId(), text: text, completed: false });
    commit();
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      commit();
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    commit();
  }

  function clearCompleted() {
    tasks = tasks.filter((t) => !t.completed);
    commit();
  }

  function setFilter(filter) {
    currentFilter = filter;
    render();
  }

  /** Save the current state and refresh the UI. */
  function commit() {
    saveTasks();
    render();
  }

  // ----- Rendering -----
  function getVisibleTasks() {
    if (currentFilter === 'active') {
      return tasks.filter((t) => !t.completed);
    }
    if (currentFilter === 'completed') {
      return tasks.filter((t) => t.completed);
    }
    return tasks;
  }

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-toggle';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', 'Mark "' + task.text + '" as done');

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text; // textContent (not innerHTML) prevents HTML injection

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'task-delete';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label', 'Delete "' + task.text + '"');
    deleteBtn.textContent = '\u00D7'; // multiplication sign used as an "x" icon

    li.append(checkbox, text, deleteBtn);
    return li;
  }

  function render() {
    const visible = getVisibleTasks();

    const fragment = document.createDocumentFragment();
    visible.forEach((task) => fragment.appendChild(createTaskElement(task)));
    list.textContent = '';
    list.appendChild(fragment);

    emptyState.textContent = EMPTY_MESSAGES[currentFilter];
    emptyState.hidden = visible.length > 0;

    const remaining = tasks.filter((t) => !t.completed).length;
    countEl.textContent = remaining + (remaining === 1 ? ' task left' : ' tasks left');

    clearBtn.hidden = !tasks.some((t) => t.completed);

    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === currentFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  // ----- Event listeners -----
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text) {
      addTask(text);
    }
    form.reset();
    input.focus();
  });

  // Event delegation: a single listener handles every task in the list.
  list.addEventListener('change', (event) => {
    if (event.target.matches('.task-toggle')) {
      toggleTask(event.target.closest('.task-item').dataset.id);
    }
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('.task-delete');
    if (button) {
      deleteTask(button.closest('.task-item').dataset.id);
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  clearBtn.addEventListener('click', clearCompleted);

  render();
})();
