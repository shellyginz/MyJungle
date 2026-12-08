
const cards = document.getElementsByClassName('card');
const bgMusic = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-btn');
const nowPlaying = document.getElementById('now-playing');
const overlay = document.getElementById('overlay');
const enterBtn = document.getElementById('enter-btn');


const MUSIC_VOLUME = 0.4;        
const MUSIC_QUIET_VOLUME = 0.12; 
const STORAGE_KEY = 'shellyJungleMusic';


const animalSounds = {};

let musicOn = true;   

function saveMusicPreference() {
    if (musicOn) {
        localStorage.setItem(STORAGE_KEY, 'on');
    } else {
        localStorage.setItem(STORAGE_KEY, 'off');
    }
}

function loadMusicPreference() {
    const saved = localStorage.getItem(STORAGE_KEY);

    // אם אין ערך שמור (כניסה ראשונה) - המוזיקה דולקת כברירת מחדל
    if (saved == 'off') {
        musicOn = false;
    } else {
        musicOn = true;
    }
}

function highlightCard(card) {
    card.style.transform = 'scale(1.08) rotate(-2deg)';
    card.style.boxShadow = '0 0 0 6px white, 0 0 60px var(--accent), 0 0 100px var(--accent-2)';
}

function resetCard(card) {
    card.style.transform = '';
    card.style.boxShadow = '';
}


function getAnimalSound(card) {
    const name = card.getAttribute('data-name');

    if (animalSounds[name] == undefined) {
        const sound = new Audio(card.getAttribute('data-sound'));

        sound.addEventListener('ended', function () {
            resetCard(card);
            bgMusic.volume = MUSIC_VOLUME;
        });

        sound.addEventListener('error', function () {
            resetCard(card);
            bgMusic.volume = MUSIC_VOLUME;
            nowPlaying.innerHTML = '⚠️ Missing sound file: ' + card.getAttribute('data-sound');
        });

        animalSounds[name] = sound;
    }

    return animalSounds[name];
}

function playAnimal(card) {
    const sound = getAnimalSound(card);

    sound.currentTime = 0;

    bgMusic.volume = MUSIC_QUIET_VOLUME;

    highlightCard(card);
    nowPlaying.innerHTML = '🎶 Now playing: ' + card.getAttribute('data-name');

    sound.play();
}

function findCardByKey(pressedKey) {
    for (const card of cards) {
        const englishKey = card.getAttribute('data-key');
        const hebrewKey = card.getAttribute('data-key-he');

        if (pressedKey == englishKey || pressedKey == hebrewKey) {
            return card;
        }
    }

    return null;
}


function updateMusicButton() {
    if (musicOn) {
        musicBtn.innerHTML = '🔊 Music on';
        musicBtn.style.background = '';
    } else {
        musicBtn.innerHTML = '🔇 Music off';
        musicBtn.style.background = '#5c5470';
    }
}

function startBackgroundMusic() {
    bgMusic.volume = MUSIC_VOLUME;
    bgMusic.play();
}

function hideOverlay() {
    overlay.style.display = 'none';
}

function toggleMusic() {
    if (musicOn) {
        musicOn = false;
        bgMusic.pause();
    } else {
        musicOn = true;
        startBackgroundMusic();
    }

    updateMusicButton();
    saveMusicPreference();
}


for (const card of cards) {
    card.addEventListener('click', function () {
        playAnimal(card);
    });
}


document.addEventListener('keydown', function (event) {
    const pressedKey = event.key.toLowerCase();   
    const card = findCardByKey(pressedKey);

    if (card != null) {
        playAnimal(card);
    }
});

musicBtn.addEventListener('click', toggleMusic);

enterBtn.addEventListener('click', function () {
    hideOverlay();
    if (musicOn) {
        startBackgroundMusic();
    }
});

bgMusic.addEventListener('playing', hideOverlay);


function showMusicMissing() {
    hideOverlay();
    nowPlaying.innerHTML = '⚠️ Missing background music: sounds/jungle-music.mp3';
}

bgMusic.addEventListener('error', showMusicMissing);

window.addEventListener('load', function () {
    loadMusicPreference();
    updateMusicButton();

    if (bgMusic.error != null) {
        showMusicMissing();
    } else if (musicOn) {
        startBackgroundMusic();
    } else {
        hideOverlay();
    }
});
