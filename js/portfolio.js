const portrait = document.querySelector('.portrait img');
const looks = ['0003','0250','0421'].map(id =>
  document.querySelector(`.photo-grid img[src$="-${id}.svg"]`));
let current = 0;
document.querySelectorAll('.looks button').forEach((button, i) => {
  button.addEventListener('click', () => {
    current = (current + (i ? 1 : -1) + looks.length) % looks.length;
    portrait.src = looks[current].src;
    portrait.alt = looks[current].alt;
    document.querySelector('.looks span').textContent = '0' + (current + 1) + ' / 03';
  });
});

const player = document.querySelector('#player');
const frame = player.querySelector('iframe');
const video = player.querySelector('video');
const instagramLink = player.querySelector('.instagram-link');
document.querySelectorAll('.reel, #watch').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const reel = link.id === 'watch' ? document.querySelector('#showreel') : link;
    const title = reel.querySelector('h3').textContent;
    player.querySelector('strong').textContent = title;
    const local = reel.id === 'showreel';
    const instagram = reel.hostname === 'www.instagram.com';
    instagramLink.hidden = !instagram;
    video.hidden = !local;
    frame.hidden = local;
    player.showModal();
    if (local) {
      video.poster = reel.querySelector('img').src;
      video.src = reel.href;
      video.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ });
    } else {
      const url = new URL(reel.href);
      if (instagram) {
        instagramLink.href = reel.href;
        url.pathname += 'embed';
      } else {
        url.searchParams.set('autoplay', url.hostname.includes('wistia') ? 'true' : '1');
      }
      frame.title = title;
      frame.src = url.href;
    }
  });
});
player.querySelector('button').onclick = () => player.close();
player.onclick = event => { if (event.target === player) player.close(); };
player.onclose = () => {
  frame.removeAttribute('src');
  if (video.hasAttribute('src')) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
};

const gallery = document.querySelector('#lightbox');
const photo = gallery.querySelector('img');
const thumbnails = [...document.querySelectorAll('.photo-grid figure')];
const [previous, next, dismiss] = gallery.querySelectorAll('button');
let selected = 0;
function showPhoto(index) {
  selected = (index + thumbnails.length) % thumbnails.length;
  const source = thumbnails[selected].querySelector('img');
  photo.src = source.src;
  photo.alt = source.alt;
  gallery.querySelector('span').textContent = (selected + 1) + ' / ' + thumbnails.length;
}
thumbnails.forEach((item, index) => {
  item.onclick = () => {
    showPhoto(index);
    gallery.showModal();
  };
  item.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      item.click();
    } else if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      const columns = getComputedStyle(item.parentElement).gridTemplateColumns.split(' ').length;
      const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns, ArrowDown:columns};
      thumbnails[(index + step[event.key] + thumbnails.length) % thumbnails.length].focus();
    }
  };
});
previous.onclick = () => showPhoto(selected - 1);
next.onclick = () => showPhoto(selected + 1);
dismiss.onclick = () => gallery.close();
gallery.onclick = event => { if (event.target === gallery) gallery.close(); };
gallery.onkeydown = event => {
  if (!event.key.startsWith('Arrow')) return;
  event.preventDefault();
  showPhoto(selected + (['ArrowLeft','ArrowUp'].includes(event.key) ? -1 : 1));
};
let start;
photo.onpointerdown = event => {
  if (!event.isPrimary) return;
  start = event.clientX;
  photo.setPointerCapture(event.pointerId);
};
photo.onpointercancel = () => { start = undefined; };
photo.onpointerup = event => {
  if (!event.isPrimary || start === undefined) return;
  const dx = event.clientX - start;
  if (Math.abs(dx) > 45) showPhoto(selected + (dx < 0 ? 1 : -1));
  start = undefined;
};
