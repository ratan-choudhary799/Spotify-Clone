console.log('Lets write JavaScript');

let currentSong = new Audio();
let songs = [];
let currFolder = "";
let currentButton = null; // Show modal

//information for search buttons
document.getElementById("searchBtn").addEventListener("click", () => {
    let query = document.getElementById("searchInput").value.toLowerCase().trim();
    if (!query) {
        alert("Please enter a song name!");
        return;
    }

    let foundSong = songs.find(song => song.toLowerCase().includes(query));

    if (foundSong) {
        currentSong.src = `${currFolder}/${foundSong}`;
        currentSong.play();
        document.querySelector(".play").src = "pause.svg"; // update play button
        document.querySelector(".songinfo").innerText = foundSong; // show song name
    } else {
        alert("Song not found!");
    }
});


//signup and loginbtn information
document.querySelector(".signupbtn").addEventListener("click", () => {
    document.getElementById("signupModal").style.display = "flex";
});

document.querySelector(".loginbtn").addEventListener("click", () => {
    document.getElementById("loginModal").style.display = "flex";
});

// Close modal
document.querySelectorAll(".close-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        document.getElementById(e.target.dataset.close).style.display = "none";
    });
});

// Close modal when clicking outside content
window.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal")) {
        e.target.style.display = "none";
    }
});




// Convert seconds to MM:SS format
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

// Fetch songs from folder
async function getSongs(folder) {
    currFolder = folder;
    try {
        let a = await fetch(`/${folder}/`);
        let response = await a.text();
        let div = document.createElement("div");
        div.innerHTML = response;
        let as = div.getElementsByTagName("a");
        songs = [];

        for (let index = 0; index < as.length; index++) {
            const element = as[index];
            if (element.href.endsWith(".mp3")) {
                songs.push(element.href.split(`/${folder}/`)[1]);
            }
        }

        // Show all songs in playlist
        let songUL = document.querySelector(".songList ul");
        if (!songUL) return;
        songUL.innerHTML = "";

        for (const song of songs) {
            songUL.innerHTML += `
                <li>
                    <img class="invert" width="34" src="img/music.svg" alt="">
                    <div class="info">
                        <div>${song.replaceAll("%20", " ")}</div>
                        <div>Harry</div>
                    </div>
                    <div class="playnow">
                        <span>Play Now</span>
                        <img class="invert" src="img/play.svg" alt="">
                    </div>
                </li>`;
        }

        

        // Attach click listener to songs
        Array.from(document.querySelectorAll(".songList li")).forEach(li => {
            li.addEventListener("click", () => {
                let trackName = li.querySelector(".info div").innerText.trim();
                playMusic(trackName);
            });
        });

    } catch (error) {
        console.error("Error loading songs:", error);
    }
    return songs;
}

// Play selected music
const playMusic = (track, pause = false) => {
    currentSong.src = `/${currFolder}/` + track;
    if (!pause) {
        currentSong.play();
        play.src = "img/pause.svg";
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
};

// Display albums from folders
async function displayAlbums() {
    console.log("Displaying albums");
    let albums = ["Angry_(mood)", "Agneepath_(mood)", "LOVE_MASHUP", "ncs"]; // Add more folders here
    let cardContainer = document.querySelector(".cardContainer");
    if (!cardContainer) return;
    cardContainer.innerHTML = "";

    for (let folder of albums) {
        try {
            let response = await fetch(`/songs/${folder}/info.json`);
            if (!response.ok) {
                console.warn(`info.json not found for ${folder}`);
                continue;
            }
            let data = await response.json();

            cardContainer.innerHTML += `
                <div data-folder="${folder}" class="card">
                    <div class="play">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5" stroke-linejoin="round" />
                        </svg>
                    </div>
                    <img src="/songs/${folder}/cover.jpg" alt="">
                    <h2>${data.title}</h2>
                    <p>${data.description}</p>
                </div>`;
        } catch (error) {
            console.error(`Error loading album ${folder}:`, error);
        }
    }

    // Add click events to load songs
    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", async () => {
            let folder = card.dataset.folder;
            await getSongs(`songs/${folder}`);
            playMusic(songs[0]);
        });
    });
}


async function main() {
    // Load songs
    await getSongs("songs/ncs");
    playMusic(songs[0], true);

    // Display albums
    await displayAlbums();

    // Play/Pause button
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "img/pause.svg";
        } else {
            currentSong.pause();
            play.src = "img/play.svg";
        }
    });

    // Listen for timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;

        // Move circle
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";

        // Change seekbar color based on progress
        let progress = (currentSong.currentTime / currentSong.duration) * 100;
        document.querySelector(".seekbar").style.background =
            `linear-gradient(to right, #1db954 ${progress}%, black ${progress}%)`;
    });



    // Sidebar toggle
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    // Previous button
    previous.addEventListener("click", () => {
        currentSong.pause();
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1]);
        }
    });

    // Next button
    next.addEventListener("click", () => {
        currentSong.pause();
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1]);
        }
    });

    // Volume control
    let volumeSlider = document.querySelector(".range input");
    if (volumeSlider) {
        volumeSlider.addEventListener("change", (e) => {
            currentSong.volume = parseInt(e.target.value) / 100;
            if (currentSong.volume > 0) {
                document.querySelector(".volume>img").src =
                    document.querySelector(".volume>img").src.replace("mute.svg", "volume.svg");
            }
        });
    }

    // Mute button
    document.querySelector(".volume>img").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = e.target.src.replace("volume.svg", "mute.svg");
            currentSong.volume = 0;
            volumeSlider.value = 0;
        } else {
            e.target.src = e.target.src.replace("mute.svg", "volume.svg");
            currentSong.volume = 0.1;
            volumeSlider.value = 10;
        }
    });
    // Add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("input", (e) => {
        let volumeValue = parseInt(e.target.value);
        console.log("Setting volume to", volumeValue, "/ 100");
        currentSong.volume = volumeValue / 100;

        let volumeIcon = document.querySelector(".volume>img");

        if (volumeValue === 0) {
            // Change to mute icon when slider is 0
            volumeIcon.src = volumeIcon.src.replace("volume.svg", "mute.svg");
        } else {
            // Change to volume icon when slider > 0
            volumeIcon.src = volumeIcon.src.replace("mute.svg", "volume.svg");
        }
    });

}

main();