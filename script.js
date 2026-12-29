const glow = document.getElementById('glow');

function goTo(id) {
  document.querySelector('.room.active').classList.remove('active');
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

document.querySelectorAll('[data-go]').forEach(btn => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.go;

    if (btn.classList.contains('gate')) {
      // Castle doors: open, glow, then enter the hall
      btn.classList.add('open');
      startSound();
      setTimeout(() => glow.classList.add('on'), 1000);
      setTimeout(() => {
        goTo(next);
        glow.classList.remove('on');
      }, 2500);

    } else if (next === 'crypt') {
      // Crypt: the bedroom slides up, then the crypt rises from below
      const room = document.querySelector('.room.active');
      room.classList.add('sink');
      setTimeout(() => {
        room.classList.remove('sink');
        goTo(next);
      }, 900);

    } else {
      // Every other room: just switch
      goTo(next);
    }
  });
});

const watcher = new IntersectionObserver(entries => {
  entries.forEach(e => e.target.classList.toggle('seen', e.isIntersecting));
}, { threshold: 0.5 });

document.querySelectorAll('.dish').forEach(d => watcher.observe(d));




// Wardrobe: pick a class, then flip through its cards
const looks = {
  vampire: {
    text: "Satin or lace pajamas, long robes, blacks and deep reds. Be romantic! You've got all the time in the world.",
    images: ["art/vampire1.jpg", "art/vampire2.jpg"]
  },
  hunter: {
    text: "Dark flannels, henleys, comfortable pants. Just ask yourself: What Would A Belmont Wear?",
    images: ["art/hunter1.jpg", "art/hunter2.jpg"]
  },
  speaker: {
    text: "A traveling storyteller and magician needs to be comfortable! Robes, oversized hoodies, long dresses, soft layers.",
    images: ["art/speaker1.jpg", "art/speaker2.jpg"]
  }
};

const card = document.getElementById('card');
let mode = 'vampire';
let index = 0;

function showCard(direction = 1) {
  const { text, images } = looks[mode];
  card.src = images[index];
  card.alt = `${mode} outfit ${index + 1}`;
  document.getElementById('look-text').textContent = text;
  document.getElementById('count').textContent = `${index + 1} / ${images.length}`;
  document.querySelectorAll('[data-look]').forEach(tab =>
    tab.classList.toggle('on', tab.dataset.look === mode));
  card.animate(
    [{ transform: `translateX(${direction * 60}px) rotate(${direction * 8}deg)`, opacity: 0 }, {}],
    { duration: 300, easing: 'ease-out' }
  );
}

function flip(direction) {
  const total = looks[mode].images.length;
  index = (index + direction + total) % total;
  showCard(direction);
}

document.querySelectorAll('[data-look]').forEach(tab => {
  tab.addEventListener('click', () => {
    mode = tab.dataset.look;
    index = 0;
    showCard();
  });
});
document.getElementById('prev').addEventListener('click', () => flip(-1));
document.getElementById('next').addEventListener('click', () => flip(1));

// Swiping on phones
let startX = 0;
card.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
card.addEventListener('touchend', e => {
  const moved = e.changedTouches[0].clientX - startX;
  if (Math.abs(moved) > 40) flip(moved < 0 ? 1 : -1);
});

if (document.documentElement.lang === 'es') {
  looks.vampire.text = "Pijamas de satín o encaje, batas largas, negros y rojos intensos. ¡Ponete romántica! Tenés todo el tiempo del mundo.";
  looks.hunter.text = "Franela oscura, camisetas de manga larga, pantalones cómodos. Preguntate: ¿qué se pondría un Belmont?";
  looks.speaker.text = "Quien viaja contando historias y haciendo magia necesita comodidad. Batas, sudaderas grandes, vestidos largos, capas suaves.";
}

showCard();





document.querySelectorAll('[data-slide]').forEach(btn => {
  btn.addEventListener('click', () => {
    const step = document.querySelector('.outfit').offsetWidth + 16;
    catalog.scrollBy({ left: step * btn.dataset.slide, behavior: 'smooth' });
  });
});

// Load room backgrounds ahead of time
window.addEventListener('load', () => {
  ['hall', 'bedroom', 'crypt'].forEach(name => {
    new Image().src = `art/${name}.webp`;
  });
});


// Music and door sound
const music = document.getElementById('music');
const creak = document.getElementById('creak');
const soundBtn = document.getElementById('sound');
let muted = false;

function startSound() {
  music.volume = 0.4;
  creak.play().catch(() => {});
  music.play().catch(() => {});
  soundBtn.hidden = false;
}

soundBtn.addEventListener('click', () => {
  muted = !muted;
  muted ? music.pause() : music.play();
  soundBtn.classList.toggle('off', muted);
});

// Pause when someone leaves the tab
document.addEventListener('visibilitychange', () => {
  if (soundBtn.hidden || muted) return;
  document.hidden ? music.pause() : music.play();
});