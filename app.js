import { marked } from 'https://cdn.jsdelivr.net/npm/marked@12.0.2/lib/marked.esm.js';
const main = document.querySelector('main');

async function load(path) {
  const r = await fetch(path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(path + ' not found');
  const text = await r.text(), meta = {};
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m ? text.slice(m[0].length) : text };
}

// Markdown plus ":::blocks", "@youtube" and "@model"
function render(md) {
  const lines = md.split(/\r?\n/), out = [];
  let plain = [];
  const flush = () => { out.push(marked.parse(plain.join('\n'))); plain = []; };
  for (let i = 0; i < lines.length; i++) {
    const block = lines[i].match(/^:::\s*([\w -]+)/);
    const tag = lines[i].match(/^@(youtube|model|clip)\s+(\S+)(?:\s+(portrait))?/);
    if (block) {
      flush();
      const inner = [];
      let depth = 1;
      for (i++; i < lines.length; i++) {
        if (/^:::\s*\w/.test(lines[i])) depth++;
        else if (/^:::\s*$/.test(lines[i]) && --depth === 0) break;
        inner.push(lines[i]);
      }
      const name = block[1].trim(), body = inner.join('\n');
      if (name === 'cards')
        out.push(`<div class="grid" data-cards="${inner.map(s => s.trim()).filter(Boolean)}"></div>`);
      else if (name === 'columns')
        out.push(`<div class="columns">${body.split(/^\+\+\+\s*$/m).map(c => `<div>${render(c)}</div>`).join('')}</div>`);
      else out.push(`<div class="${name}">${render(body)}</div>`);
    } else if (tag) {
      flush();
      if (tag[1] === 'model') out.push(`<div class="viewer" data-src="${tag[2]}"></div>`);
      else if (tag[1] === 'clip') out.push(`<video class="clip" src="${tag[2]}" autoplay muted loop playsinline controls></video>`);
      else {
        const id = tag[2].match(/([\w-]{11})(?:[?&][^/]*)?$/)?.[1];
        out.push(`<iframe class="video ${tag[3] || tag[2].includes('/shorts/') ? 'portrait' : ''}" src="https://www.youtube.com/embed/${id}" title="Video" allowfullscreen></iframe>`);
      }
    } else plain.push(lines[i]);
  }
  flush();
  return out.join('');
}

// Turn bare file names into paths inside the page's folder, and apply image options
function prepare(html, base) {
  const t = document.createElement('template');
  t.innerHTML = html;
  for (const attr of ['src', 'href', 'data-src'])
    t.content.querySelectorAll(`[${attr}]`).forEach(el => {
      const v = el.getAttribute(attr);
      if (!/^([a-z]+:|\/|#)/i.test(v)) el.setAttribute(attr, base + v);
    });
  t.content.querySelectorAll('img').forEach(img => {
    const fig = document.createElement('figure');
    for (const o of img.title.split(' ')) {
      if (o.startsWith('width=')) fig.style.width = o.slice(6);
      else if (['left', 'right', 'center'].includes(o)) fig.classList.add(o);
    }
    img.removeAttribute('title');
    img.replaceWith(fig);
    fig.append(img);
    if (img.alt) fig.appendChild(document.createElement('figcaption')).textContent = img.alt;
  });
  t.content.querySelectorAll('p').forEach(p => {
    const kids = [...p.childNodes];
    if (p.querySelector('figure') && kids.every(n => ['FIGURE', 'BR'].includes(n.nodeName) || !n.textContent.trim()))
      p.replaceWith(...kids.filter(n => n.nodeName === 'FIGURE'));
  });
  return t.content;
}

// Click an image to enlarge it; click outside it or press Escape to close
const lightbox = document.body.appendChild(document.createElement('dialog'));
lightbox.className = 'lightbox';
lightbox.setAttribute('aria-label', 'Enlarged image');
lightbox.innerHTML = '<button type="button" aria-label="Close">×</button><figure><img alt=""><figcaption></figcaption></figure>';
lightbox.onclick = e => { if (e.target.tagName !== 'IMG') lightbox.close(); };
function enlarge(img) {
  const big = lightbox.querySelector('img');
  big.src = img.src;
  big.alt = img.alt;
  lightbox.querySelector('figcaption').textContent = img.alt;
  lightbox.showModal();
}
main.addEventListener('click', e => { if (e.target.matches('figure img')) enlarge(e.target); });
main.addEventListener('keydown', e => {
  if (e.target.matches('figure img') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); enlarge(e.target); }
});

let visit = 0;
async function show() {
  const mine = ++visit;
  const name = location.hash.replace(/^#\/?/, '') || 'home';
  try {
    const { meta, body } = await load(`content/${/^[\w-]+$/.test(name) ? name : 'home'}/page.md`);
    if (mine !== visit) return;
    document.title = meta.title || name;
    main.replaceChildren(prepare(render(body), `content/${name}/`));
    scrollTo(0, 0);
    if (lightbox.open) lightbox.close();
    main.querySelectorAll('figure img').forEach(img => { img.tabIndex = 0; img.setAttribute('role', 'button'); });
    main.querySelectorAll('video').forEach(v => { v.muted = true; v.play().catch(() => {}); });
    for (const grid of main.querySelectorAll('[data-cards]'))
      for (const slug of grid.dataset.cards.split(',')) {
        const a = grid.appendChild(document.createElement('a'));
        a.className = 'card';
        a.href = '#/' + slug;
        load(`content/${slug}/page.md`).then(({ meta }) => {
          const image = meta.thumbnail
            ? `<img src="content/${slug}/${meta.thumbnail}" alt="" onerror="this.remove()">` : '';
          a.innerHTML = `<div class="tile ${meta.fit || ''}">${image}</div>`
            + `<h3>${meta.title || slug}</h3><p>${meta.summary || ''}</p>`;
        }).catch(e => a.textContent = e.message);
      }
    // Nothing 3D is downloaded until the visitor asks for it
    for (const el of main.querySelectorAll('.viewer')) {
      const button = el.appendChild(document.createElement('button'));
      button.type = 'button';
      button.className = 'view3d';
      // Optional preview: "model.glb" uses "model-3d.webp" from the same folder
      const preview = el.dataset.src.replace(/\.gl(b|tf)$/i, '-3d.webp');
      button.innerHTML = `<img src="${preview}" alt="" loading="lazy" onerror="this.remove()"><span>View in 3D</span>`;
      const label = button.querySelector('span');
      button.onclick = async () => {
        button.disabled = true;
        label.textContent = 'Loading…';
        try {
          const { mount } = await import('./viewer.js');
          button.remove();
          mount(el);
        } catch (e) { label.textContent = 'Could not load the 3D viewer'; }
      };
    }
  } catch (e) { if (mine === visit) main.textContent = e.message; }
}

load('content/nav.md').then(({ body }) => document.querySelector('nav').innerHTML = marked.parse(body));
addEventListener('hashchange', show);
show();
