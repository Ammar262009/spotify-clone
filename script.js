play = document.getElementById('playbtn');
circle = document.querySelector('.circle');

function generateCard(name,description,img,dataset){
    let cardHtml = `<div data-folder=${dataset} class="card">
                            <div class="play">
                                <svg width="50" height="50" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
                                    <!-- Circular Button Background -->
                                    <circle cx="25" cy="25" r="24" fill="#38e672"/>
                                    
                                    <!-- Play Icon -->
                                    <path d="M18 14 L34 25 L18 36 Z" fill="black"/>
                                </svg>
                                
                                
                            </div>
                            <img src="${img}">
                            <h2>${name}</h2>
                            <p>${description}</p>
                        </div>`

    document.body.querySelector('.cardContainer').innerHTML += cardHtml;                    
}
generateCard('Hello world',"I am created using Javascript","https://i.scdn.co/image/ab67616d00001e025fe9856a449aab589c06b6c8");



function formatTime(seconds) {
    if(isNaN(seconds) || seconds < 0) {
        return "00:00"; // Return default value for invalid input
    }
    seconds = Math.floor(seconds);
    const minutes = Math.floor(seconds / 60);
    
    const secs = seconds % 60;

    // Ensures two-digit format
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(secs).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}
let songs;
let songName;
let currFolder;
async function getSongs(folder) {
    currFolder = folder;
    try {
        let response = await fetch(`http://127.0.0.1:5500/songs/${folder}/`);
        let data = await response.text();
        let div = document.createElement('div');
        div.innerHTML = data;

        let songs = [];
        let links = div.getElementsByTagName('a');
        for (let link of links) {
            if (link.href.endsWith('.mp3')) {
                let songName = decodeURIComponent(link.href.split(`/songs/${folder}/`)[1]); // Decode song name
                songs.push(songName);
            }
        }
        
        let songUl = document.querySelector('.songlist ul');
        let listItems = "";
        songUl.innerHTML = ""; // Clear existing list items
        for (const song of songs) {
            let shortSongName = song.length >= 16 ? song.slice(0, 16) + '...' : song;

            listItems += `
                <li data-song="${song}"> 
                    <img src="assets/music.svg" class='invert' alt="">
                    <div class="info">
                        <div class="songName">${shortSongName}</div>
                        <div class="songArtist">Ammar</div>
                    </div>
                    <img src="assets/play.svg" class='invert playNow' alt="playNow">
                </li>`;
        }

        songUl.innerHTML = listItems;

        document.querySelectorAll('.songlist li').forEach((item) => {
            item.addEventListener('click', () => {
                let fullSongName = item.getAttribute('data-song'); // Get full decoded song name
                playMusic(fullSongName);
            });
        });


        return songs;
    } catch (error) {
        console.error("Error fetching songs:", error);
        return [];
    }
    
}

let currentSong = new Audio();
const playMusic = (songName, pause=false) => {
    // let audio = new Audio('/songs/' + songName);
    currentSong.src = `/songs/${currFolder}/` + songName;
    if(!pause){
        currentSong.play();
        play.src = 'assets/pause.svg'
    }
    document.querySelector('.songinfo').innerHTML = songName
    document.querySelector('.songtime').innerHTML = "00:00 / 00:00"
}

async function displayAlbums(){
    let response = await fetch(`http://127.0.0.1:5500/songs/`);
    let data = await response.text();
    let div = document.createElement('div');
    let anchors = div.getElementsByTagName('a')
    div.innerHTML = data;
    let array = Array.from(anchors)

    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        
    
        // console.log(e.href)
        if (e.href.includes('/songs/')) {
            let folder = e.href.split('/').slice(-2)[1];
            let response = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
            let data = await response.json();   
            // console.log(data)
            generateCard(data.tittle,data.description,`http://127.0.0.1:5500/songs/${folder}/cover.jpeg`,folder)
        }
    };
    
    // Load the playlist when a card is clicked 
    Array.from(document.querySelectorAll('.card')).forEach(e => {
        e.addEventListener('click', async (item) => {
            songs = await getSongs(item.currentTarget.dataset.folder);
            playMusic(songs[0], true);
        });
    });


}


async function main() {
    songs = await getSongs('birthday');
    playMusic(songs[0], true);

    await displayAlbums();

    play.addEventListener('click', ()=>{
        if(currentSong.paused){
            currentSong.play();
            play.src = 'assets/pause.svg' //for pause svg default
        }
        else{
            currentSong.pause();
            play.src = 'assets/play.svg'
        }
    })

    currentSong.addEventListener('timeupdate', () => {
        // console.log(currentSong.currentTime/currentSong.duration);
        document.querySelector('.songtime').innerHTML = `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}`;
        circle.style.left = (currentSong.currentTime / currentSong.duration) * 96 + '%'
    })

    document.querySelector('.seekbar').addEventListener('click', e =>{
        circle.style.left= ((e.offsetX/e.target.getBoundingClientRect().width)*100) + '%';
        currentSong.currentTime = currentSong.duration * ((e.offsetX/e.target.getBoundingClientRect().width));
    })

    //add eventlistner for hamburger
    document.querySelector('.hamburger').addEventListener('click', ()=>{
        document.querySelector('.left').style.left = 0
    })
    document.querySelector('.close').addEventListener('click', ()=>{
        document.querySelector('.left').style.left = '-140%'
    })

    document.querySelector('#previous-btn').addEventListener('click', ()=>{
        let index = songs.indexOf(decodeURIComponent(currentSong.src.split(`/songs/${currFolder}/`).slice(-1)[0]))
        if((index-1) > 0){
            playMusic(songs[index - 1])

        }
    })
    document.querySelector('#next-btn').addEventListener('click', ()=>{
        // console.log(songs)
        let index = songs.indexOf(decodeURIComponent(currentSong.src.split(`/songs/${currFolder}/`).slice(-1)[0]))
        if((index+1) < songs.length){
            playMusic(songs[index + 1])
        }
    })

    
    document.querySelector('.range').getElementsByTagName('input')[0].addEventListener('change', e=>{
        // console.log(e.target.value /100 )
        currentSong.volume = e.target.value / 100;
        let volume = document.querySelector('.volume input').value;
        let volume_img = document.querySelector('.volume img')
        currentSong.volume = volume/100;
        
        if(volume >= 70){
            volume_img.src = 'assets/volume.svg'
        }
        else if(volume <= 70 && volume >1){
            volume_img.src = 'assets/volume-low.svg'
        }
        else if(volume < 1 ){
            volume_img.src = 'assets/volume-mute.svg'
        }
    })
    document.querySelector('.volume').addEventListener('click', ()=>{
        let volume = document.querySelector('.volume input').value;
        currentSong.volume = volume/100;
        // console.log(volume)
        if(document.querySelector('#range').style.display == 'block' &&  window.matchMedia("(max-width: 800px)").matches){
            document.querySelector('#range').style.display = 'none'

        }
        else {
            document.querySelector('#range').style.display = 'block'

        }
    })

    if(circle.style.left <= 0){
        circle.style.left = 0;
    }
    else if(circle.style.left >= 96){
        circle.style.left = '96%';
    }

    
}

main();