// Encuesta de playtest: pregunta dentro del juego y guarda en un formulario de Google
window.survey = (() => {
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd_Etr33mGpM9HcMuUtUFumW_atGFacOlUsgNQN9_biCgmomQ/';
  const FIELD = { version: 1550355125, fun: 560705699, level: 2018792259, again: 193203820, best: 133098469, bad: 1349852558, nick: 1267841919, data: 811621953 };
  const css = document.createElement('style');
  css.textContent = `.sv{max-width:560px;margin:22px auto 0;padding:18px;border-radius:14px;background:#ffffff14;text-align:left;color:#fbf7ff;font-size:16px}
.sv h3{margin:0 0 4px;font-size:21px;line-height:1.2}.sv fieldset{border:0;padding:0;margin:14px 0 0}.sv legend,.sv label{display:block;font-weight:600;padding:0;margin:0 0 6px}.sv label{margin-top:14px}
.sv .o{display:flex;flex-wrap:wrap;gap:6px}.sv button{font:600 16px/1.2 inherit;font-family:inherit;min-height:44px;min-width:48px;padding:9px 14px;border:0;border-radius:10px;background:#ffffff24;color:inherit;cursor:pointer}
.sv button:hover{background:#ffffff3d}.sv button[aria-pressed=true]{background:#ffd166;color:#33240a}.sv button.s{background:#7ee8ff;color:#081433;margin-top:16px;width:100%}
.sv button:focus-visible,.sv textarea:focus-visible,.sv input:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.sv textarea,.sv input{width:100%;font:16px/1.4 inherit;font-family:inherit;color:#fbf7ff;background:#00000059;border:1px solid #ffffff66;border-radius:9px;padding:10px;resize:vertical}
.sv .n{font-size:14px;margin:12px 0 0!important;max-width:none!important;color:#cfd8f0}.sv .e{font-weight:600;color:#ffd166;margin:10px 0 0!important;max-width:none!important}`;
  document.head.append(css);
  const el = (t, txt, cls) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; };
  let serial = 0;
  // questions: [{key, q, options}] o [{key, q, text: 'area'|'line'}]
  return function mount(parent, { title, intro, questions, version, data }) {
    const box = el('form', '', 'sv'), answers = {};
    box.append(el('h3', title)); if (intro) box.append(el('p', intro, 'n'));
    for (const q of questions) {
      if (q.options) {
        const f = el('fieldset'), row = el('div', '', 'o'); f.append(el('legend', q.q), row);
        for (const o of q.options) {
          const b = el('button', o); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
          b.onclick = () => { answers[q.key] = o; for (const x of row.children) x.setAttribute('aria-pressed', x === b); note.textContent = ''; };
          row.append(b);
        }
        box.append(f);
      } else {
        const l = el('label', q.q), i = el(q.text === 'line' ? 'input' : 'textarea'); i.id = 'sv' + ++serial; l.htmlFor = i.id;
        i.maxLength = q.text === 'line' ? 30 : 600; if (q.text !== 'line') i.rows = 2; i.oninput = () => { answers[q.key] = i.value.trim(); note.textContent = ''; };
        box.append(l, i);
      }
    }
    const note = el('p', '', 'e'); note.setAttribute('aria-live', 'polite');
    const send = el('button', 'Enviar mi opinión', 's'); send.type = 'submit';
    box.append(send, note, el('p', data ? 'Se envían tus respuestas y datos de la partida: armas, aciertos, duración y tamaño de pantalla. No pedimos nombre ni correo.' : 'No pedimos nombre ni correo.', 'n'));
    box.onsubmit = async ev => {
      ev.preventDefault();
      if (!Object.values(answers).some(Boolean)) { note.textContent = 'Responde al menos una pregunta.'; return; }
      send.disabled = true; note.textContent = 'Enviando…';
      const body = new URLSearchParams(), all = { version, ...answers, data: Object.entries(data ? data() : {}).map(([k, v]) => `${k}: ${v}`).join(' | ') };
      for (const [k, v] of Object.entries(all)) if (v) body.set('entry.' + FIELD[k], String(v).slice(0, 1500));
      try {
        await fetch(FORM + 'formResponse', { method: 'POST', mode: 'no-cors', body });
        box.replaceChildren(el('h3', '¡Gracias!'), el('p', 'Tu opinión ya va en camino.', 'n'));
      } catch (e) { send.disabled = false; note.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo otra vez.'; }
    };
    parent.append(box);
  };
})();
