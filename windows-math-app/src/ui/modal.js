// A friendly yes/no dialog (instead of the browser's plain confirm box).
import { h } from '../lib/util.js';

export function modal({ title, text, ok = 'OK', cancel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    const close = (v) => {
      backdrop.remove();
      document.removeEventListener('keydown', onKey, true);
      resolve(v);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(false); }
    };
    const okBtn = h('button', { class: 'btn ' + (danger ? 'btn-danger' : 'btn-primary'), onClick: () => close(true) }, ok);
    const backdrop = h('div', { class: 'modal-backdrop', onClick: (e) => { if (e.target === backdrop) close(false); } },
      h('div', { class: 'modal card', role: 'dialog', 'aria-modal': 'true' },
        h('h3', null, title),
        text ? h('p', null, text) : null,
        h('div', { class: 'modal-actions' },
          cancel ? h('button', { class: 'btn btn-ghost', onClick: () => close(false) }, cancel) : null,
          okBtn)));
    document.body.appendChild(backdrop);
    document.addEventListener('keydown', onKey, true);
    setTimeout(() => okBtn.focus(), 30);
  });
}
