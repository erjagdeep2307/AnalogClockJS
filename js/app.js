
let audioCtx = null;

function playTickSound() {
    // Initialize Audio Context on the first user interaction (browser security rule)
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    // 1. Create a buffer source for the ticking noise
    const bufferSize = audioCtx.sampleRate * 0.02; // Super short: 20 milliseconds
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    // Fill buffer with random white noise
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;

    // 2. Create a Gain Node to shape the volume envelope (the snap)
    const gainNode = audioCtx.createGain();
    
    // Start loud, drop to zero instantly to create a sharp click
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime); 
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.015);

    // 3. Connect nodes and play
    noiseNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    noiseNode.start();
}

let totalSeconds= null;
function updateClock() {
    const now = new Date();
    const seconds = now.getSeconds();
    const minutes = now.getMinutes();
    const hours = now.getHours();
    // --- The Angle Math ---
    // 360 deg / 60 sec = 6 deg per second
    const secondsDegrees = (seconds * 6); 
    // 360 deg / 60 min = 6 deg per minute + extra drift based on seconds
    const minutesDegrees = (minutes * 6) + (seconds * 0.1); 
    // 360 deg / 12 hours = 30 deg per hour + extra drift based on minutes
    const hoursDegrees = ((hours % 12) * 30) + (minutes * 0.5);

    if(totalSeconds === null)
    {
        totalSeconds = secondsDegrees;
    }
    else{
        let currentModulo = totalSeconds % 360;
        if (currentModulo < 0) currentModulo += 360;
        let diff = secondsDegrees - currentModulo;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        totalSeconds += diff;
    }
    // Target the elements
    const hrHand = document.querySelector('.hrsHand');
    const mnHand = document.querySelector('.minHand');
    const scHand = document.querySelector('.secHand');

    // Apply the rotation
    hrHand.style.transform = `rotate(${hoursDegrees}deg)`;
    mnHand.style.transform = `rotate(${minutesDegrees}deg)`;
    scHand.style.transform = `rotate(${totalSeconds}deg)`;
    playTickSound();
}

// 1. Run immediately on page load to eliminate lag/jumping
updateClock();

// 2. Run every second to stay perfectly synced even if the tab is backgrounded
window.addEventListener('click', () => {
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}, { once: true });
setInterval(updateClock, 1000);