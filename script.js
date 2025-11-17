const cardContainer = document.getElementById('card-container');
const dislike = document.getElementById('dislike');
const like = document.getElementById('like');
const summaryDiv = document.getElementById('summary');
const likeCountSpan = document.getElementById('like-count');
const likeCountSummary = document.getElementById('like-count-summary');
const likedCatsDiv = document.getElementById('liked-cats');

let catImages = [];
let currentIndex = 0;
let likedCats = [];
let dislikedCats = [];

async function fetchCats() {
  try {
    const response = await fetch('https://cataas.com/api/cats?limit=10');
    const data = await response.json();
    catImages = data.map((cat) => `https://cataas.com/cat/${cat.id}`);
    showStack();
  } catch (error) {
    console.log('Error fetching cats', error);
  }
}

function showStack() {
  cardContainer.innerHTML = '';
  const stack = catImages.slice(currentIndex, currentIndex + 3);
  stack.forEach((url, i) => {
    const img = document.createElement('img');
    img.src = url;
    const card = document.createElement('div');
    card.classList.add('card');
    card.appendChild(img);
    cardContainer.appendChild(card);
    if (i === 0) addSwipeEvents(card);
  });
}

function swipeLike() {
  const card = document.querySelector('.card');
  if (!card) return;
  card.classList.add('swipe-right');
  setTimeout(() => {
    likedCats.push(catImages[currentIndex]);
    updateLikeCount();
    nextCat();
  }, 300);
}

function swipeDislike() {
  const card = document.querySelector('.card');
  if (!card) return;
  card.classList.add('swipe-left');
  setTimeout(() => {
    dislikedCats.push(catImages[currentIndex]);
    nextCat();
  }, 300);
}

function updateLikeCount() {
  likeCountSpan.textContent = likedCats.length;
  likeCountSummary.textContent = likedCats.length;
}

function nextCat() {
  currentIndex++;
  if (currentIndex >= catImages.length) {
    showSummary();
  } else {
    showStack();
  }
}

function showSummary() {
  document.querySelector('.container').classList.add('hidden');
  summaryDiv.classList.remove('hidden');
  updateLikeCount();
  likedCatsDiv.innerHTML = '';
  likedCats.forEach((url) => {
    const img = document.createElement('img');
    img.src = url;
    likedCatsDiv.appendChild(img);
  });
}

like.addEventListener('click', swipeLike);
dislike.addEventListener('click', swipeDislike);

function addSwipeEvents(card) {
  let startX = 0;
  let isDragging = false;

  card.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    card.style.transition = 'none';
    isDragging = true;
  });

  card.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const diff = e.touches[0].clientX - startX;
    card.style.transform = `translateX(${diff}px) rotate(${diff / 10}deg)`;
  });

  card.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - startX;
    card.style.transition = '';
    isDragging = false;
    if (diff > 50) {
      swipeLike();
    } else if (diff < -50) {
      swipeDislike();
    } else {
      card.style.transform = '';
    }
  });

  let mouseStartX = 0;

  card.addEventListener('mousedown', (e) => {
    mouseStartX = e.clientX;
    card.style.transition = 'none';
    isDragging = true;
  });

  card.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const diff = e.clientX - mouseStartX;
    card.style.transform = `translateX(${diff}px) rotate(${diff / 10}deg)`;
  });

  card.addEventListener('mouseup', (e) => {
    const diff = e.clientX - mouseStartX;
    card.style.transition = '';
    isDragging = false;
    if (diff > 50) {
      swipeLike();
    } else if (diff < -50) {
      swipeDislike();
    } else {
      card.style.transform = '';
    }
    mouseStartX = 0;
  });

  card.addEventListener('mouseleave', () => {
    if (isDragging) {
      card.style.transition = '';
      card.style.transform = '';
      isDragging = false;
    }
  });
}

fetchCats();
