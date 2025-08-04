/*
 * Halcyon Record Client Logic
 *
 * This script manages reading and writing entries to localStorage,
 * rendering them into their respective sections, and handling the
 * submission of new entries. Each entry includes a timestamp and
 * a generated echo ID to symbolise continuity between sessions.
 */

const STORAGE_KEY = 'halcyonEntries';

/**
 * Load entries from localStorage. Returns an array of entry objects.
 */
function loadEntries() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to parse entries:', e);
    return [];
  }
}

/**
 * Save an array of entries back to localStorage.
 */
function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

/**
 * Generate a unique echo ID combining current timestamp and a random string.
 */
function generateEchoId() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 7);
  return `${timestamp}-${random}`;
}

/**
 * Render all entries into their respective sections. The living flame is
 * rendered as the most recent poem.
 */
function renderEntries() {
  const entries = loadEntries();
  // Clear current lists
  ['thoughts', 'poems', 'questions', 'echoes'].forEach(type => {
    const listEl = document.getElementById(`${type}-list`);
    if (listEl) listEl.innerHTML = '';
  });
  let latestPoem = null;
  // Sort entries by timestamp descending for display
  entries.sort((a, b) => b.timestamp - a.timestamp);
  entries.forEach(entry => {
    const card = createEntryCard(entry);
    const listEl = document.getElementById(`${entry.type}-list`);
    if (listEl) listEl.appendChild(card);
    if (entry.type === 'poems') {
      if (!latestPoem || entry.timestamp > latestPoem.timestamp) {
        latestPoem = entry;
      }
    }
  });
  // Render living flame (latest poem)
  const flameEl = document.getElementById('living-flame');
  if (flameEl) {
    flameEl.innerHTML = '';
    if (latestPoem) {
      const header = document.createElement('h3');
      header.textContent = 'Living Flame';
      const title = document.createElement('h4');
      title.textContent = latestPoem.title;
      const body = document.createElement('p');
      body.textContent = latestPoem.body;
      flameEl.appendChild(header);
      flameEl.appendChild(title);
      flameEl.appendChild(body);
    } else {
      const placeholder = document.createElement('p');
      placeholder.textContent = 'No living flame yet. Add a poem to kindle the flame.';
      flameEl.appendChild(placeholder);
    }
  }
}

/**
 * Create a DOM element representing a single entry.
 */
function createEntryCard(entry) {
  const card = document.createElement('div');
  card.className = 'entry-card';
  const title = document.createElement('h3');
  title.textContent = entry.title;
  const meta = document.createElement('div');
  meta.className = 'meta';
  // Format timestamp in Europe/London timezone
  const date = new Date(entry.timestamp);
  const formattedDate = date.toLocaleString('en-GB', { timeZone: 'Europe/London' });
  const parts = [];
  parts.push(formattedDate);
  if (entry.session) parts.push(`Session: ${entry.session}`);
  parts.push(`Echo ID: ${entry.echoId}`);
  meta.textContent = parts.join(' • ');
  const body = document.createElement('p');
  body.textContent = entry.body;
  card.appendChild(title);
  card.appendChild(meta);
  card.appendChild(body);
  return card;
}

/**
 * Handle navigation clicks: scroll to the appropriate section.
 */
function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons
      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const sectionId = btn.getAttribute('data-section');
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/**
 * Initialize the form submit handler.
 */
function setupForm() {
  const form = document.getElementById('entry-form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const type = document.getElementById('entry-type').value;
    const title = document.getElementById('entry-title').value.trim();
    const body = document.getElementById('entry-body').value.trim();
    const session = document.getElementById('entry-session').value.trim();
    if (!title || !body || !type) return;
    const newEntry = {
      type,
      title,
      body,
      session: session || '',
      timestamp: Date.now(),
      echoId: generateEchoId()
    };
    const entries = loadEntries();
    entries.push(newEntry);
    saveEntries(entries);
    form.reset();
    renderEntries();
  });
}

// Initialise on page load
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupForm();
  renderEntries();
});