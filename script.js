
const visualizerContainer = document.getElementById('visualizer');
let audioContext;
let analyser;
let audioSource;
let dataArray;
let animationFrameId;



const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');
canvas.width = canvas.offsetWidth;
canvas.height = canvas.offsetHeight;


let circleX = 100;
let circleY = 100;
let velocityX = 2;
let velocityY = 2;






const playButton = document.getElementById("playbutton");
const musicInput = document.getElementById("musicUpload");

playButton.addEventListener("click", () => {
    musicInput.click();
});

musicInput.addEventListener("change", handleFile);



function handleFile(event) {
    const file = event.target.files[0];
    if (file) {
        
        const reader = new FileReader();
        reader.onload = function(e) {
            initAudio(e.target.result);
        }
        reader.readAsArrayBuffer(file);
    }
}

async function initAudio(arrayBuffer) {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioSource) {
        audioSource.disconnect();
    }

    try {
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        audioSource = audioContext.createBufferSource();
        audioSource.buffer = audioBuffer;

        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256; // Adjust for more/less detail
        dataArray = new Uint8Array(analyser.frequencyBinCount);

        audioSource.connect(analyser);
        analyser.connect(audioContext.destination); // So you can hear the music

        audioSource.start();
        visualize();
    } catch (error) {
        console.error("Error decoding audio data:", error);
    }
}

function visualize() {
    analyser.getByteFrequencyData(dataArray);

    // --- Background fill within canvas ---
    let averageVolume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
    ctx.fillStyle = `rgb(${Math.min(averageVolume * 2, 255)}, ${Math.max(255 - averageVolume * 2, 0)}, 50)`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // --- Circle movement ---
    let highFrequencyAverage = 0;
    for (let i = dataArray.length / 2; i < dataArray.length; i++) {
        highFrequencyAverage += dataArray[i];
    }
    highFrequencyAverage /= (dataArray.length / 2);
    let circleRadius = Math.min(highFrequencyAverage / 2, 50);

    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;

    ctx.beginPath();
    ctx.arc(x, y, circleRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.closePath();

    animationFrameId = requestAnimationFrame(visualize);
}




function stopVisualization() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    if (audioSource) {
        audioSource.stop();
        audioSource.disconnect();
        audioSource = null;
    }
}

// You might want to add a way to stop the visualization 
// (e.g., when a new file is loaded)