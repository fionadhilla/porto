import { translate } from './language.js';

const form = document.querySelector('#guestbook-form');
const list = document.querySelector('#comment-list');
const status = document.querySelector('#comment-status');
const submit = form.querySelector('button[type="submit"]');

function showStatus(key) {
  status.dataset.text = key;
  status.textContent = translate(key);
}

function renderComments(comments) {
  list.replaceChildren(...comments.map(comment => {
    const item = document.createElement('li');
    const author = document.createElement('strong');
    author.textContent = comment.name || translate('commentAnonymous');
    if (!comment.name) author.dataset.text = 'commentAnonymous';
    const message = document.createElement('p');
    message.textContent = comment.message;
    item.append(author, message);
    return item;
  }));
}

const initialLoad = (async () => {
  try {
    const response = await fetch('/api/comments', { cache: 'no-store' });
    if (!response.ok) throw new Error('Cannot load comments');
    const { comments } = await response.json();
    renderComments(comments);
    if (comments.length) status.hidden = true;
    else showStatus('commentsEmpty');
  } catch {
    showStatus('commentsUnavailable');
  }
})();

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const fields = new FormData(form);
  const name = fields.get('name').trim();
  const message = fields.get('message').trim();
  submit.disabled = true;
  try {
    await initialLoad;
    status.hidden = false;
    if (!message) {
      showStatus('commentInvalid');
      return;
    }
    showStatus('commentPosting');
    const response = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, message }),
    });
    if (!response.ok) {
      showStatus(response.status === 429 ? 'commentRate' :
        response.status === 400 ? 'commentInvalid' : 'commentsUnavailable');
      return;
    }
    const { comments } = await response.json();
    renderComments(comments);
    form.reset();
    showStatus('commentPosted');
  } catch {
    showStatus('commentsUnavailable');
  } finally {
    submit.disabled = false;
  }
});
