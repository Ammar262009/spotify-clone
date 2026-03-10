
let play = document.getElementById('playbtn');
let circle = document.querySelector('.circle');
let songs = [];
let currFolder = '';
let currentSong = new Audio();

function generateCard(name, description, img, folder = 'birthday') {
    let cardHtml = `<div class="card" data-folder="${folder}">
                        <div class="play">
                            <svg width="50" height="50" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="25" cy="25" r="24" fill="#38e672"/>
                                <path d="M18 14 L34 25 L18 36 Z" fill="black"/>
                            </svg>
                        </div>
                        <img src="${img}">
                        <h2>${name}</h2>
                        <p>${description}</p>
                    </div>`;
    document.body.querySelector('.cardContainer').innerHTML += cardHtml;
}

function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    seconds = Math.floor(seconds);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function getSongs(folder) {
    currFolder = folder;
    try {
        let response = await fetch(`http://127.0.0.1:5500/songs/${folder}/`);
        let data = await response.text();
        let div = document.createElement('div');
        div.innerHTML = data;

        let links = div.getElementsByTagName('a');
        songs = [];
        for (let link of links) {
            if (link.href.endsWith('.mp3')) {
                let songName = decodeURIComponent(link.href.split(`/songs/${folder}/`)[1]);
                songs.push(songName);
            }
        }

        playMusic(songs[0], true);

        let songUl = document.querySelector('.songlist ul');
        songUl.innerHTML = "";
        for (const song of songs) {
            let shortName = song.length >= 16 ? song.slice(0, 16) + '...' : song;
            songUl.innerHTML += `
                <li data-song="${song}"> 
                    <img src="music.svg" class='invert' alt="">
                    <div class="info">
                        <div class="songName">${shortName}</div>
                        <div class="songArtist">Ammar</div>
                    </div>
                    <img src="play.svg" class='invert playNow' alt="playNow">
                </li>`;
        }

        document.querySelectorAll('.songlist li').forEach((item) => {
            item.addEventListener('click', () => {
                let fullSongName = item.getAttribute('data-song');
                playMusic(fullSongName);
            });
        });

        return songs;
    } catch (error) {
        console.error("Error fetching songs:", error);
        return [];
    }
}

const playMusic = (songName, pause = false) => {
    currentSong.src = `/songs/${currFolder}/` + songName;
    if (!pause) {
        currentSong.play();
        play.src = 'pause.svg';
    }
    document.querySelector('.songinfo').innerHTML = songName;
    document.querySelector('.songtime').innerHTML = "00:00 / 00:00";
};

async function displayAlbyms(){
    let response = await fetch(`http://127.0.0.1:5500/songs/`);
    let data = await response.text();
    let div = document.createElement('div');
    let anchors = div.getElementsByTagName('a')
    Array.from(anchors).forEach(e => {
        if (e.href.includes('/songs')) {
            console.log(e.href);
            
        }
    });
    div.innerHTML = data;
}

async function main() {
    generateCard('Hello world', "I am created using Javascript", "https://i.scdn.co/image/ab67616d00001e025fe9856a449aab589c06b6c8");
    
    
    play.addEventListener('click', () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = 'pause.svg';
        } else {
            currentSong.pause();
            play.src = 'play.svg';
        }
    });
    await displayAlbyms()
    currentSong.addEventListener('timeupdate', () => {
        document.querySelector('.songtime').innerHTML = `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}`;
        circle.style.left = (currentSong.currentTime / currentSong.duration) * 96 + '%';
    });

    document.querySelector('.seekbar').addEventListener('click', e => {
        const percentage = (e.offsetX / e.target.getBoundingClientRect().width);
        circle.style.left = `${percentage * 100}%`;
        currentSong.currentTime = currentSong.duration * percentage;
    });

    document.querySelector('.hamburger').addEventListener('click', () => {
        document.querySelector('.left').style.left = 0;
    });
    document.querySelector('.close').addEventListener('click', () => {
        document.querySelector('.left').style.left = '-140%';
    });

    document.querySelector('#previous-btn').addEventListener('click', () => {
        let index = songs.indexOf(decodeURIComponent(currentSong.src.split(`/songs/${currFolder}/`).slice(-1)[0]));
        if (index > 0) playMusic(songs[index - 1]);
    });

    document.querySelector('#next-btn').addEventListener('click', () => {
        let index = songs.indexOf(decodeURIComponent(currentSong.src.split(`/songs/${currFolder}/`).slice(-1)[0]));
        if (index + 1 < songs.length) playMusic(songs[index + 1]);
    });

    document.querySelector('.range input').addEventListener('change', e => {
        const volume = e.target.value;
        currentSong.volume = volume / 100;
        const volumeImg = document.querySelector('.volume img');
        if (volume >= 70) volumeImg.src = 'volume.svg';
        else if (volume > 1) volumeImg.src = 'volume-low.svg';
        else volumeImg.src = 'volume-mute.svg';
    });

    document.querySelector('.volume').addEventListener('click', () => {
        const range = document.querySelector('#range');
        if (range.style.display === 'block' && window.matchMedia("(max-width: 800px)").matches) {
            range.style.display = 'none';
        } else {
            range.style.display = 'block';
        }
    });

    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('click', async (e) => {
            const folder = e.currentTarget.dataset.folder;
            await getSongs(folder);
        });
    });

    await getSongs('birthday');
}

main();
