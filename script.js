const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvasBar = document.getElementById("canvasBar"); // the tag we draw our visualizer to
const ctxBar = canvasBar.getContext("2d"); // allows us to draw to the canvas
const canvasWave = document.getElementById("canvasWave"); // the tag we draw our visualizer to
const ctxWave = canvasWave.getContext("2d"); // allows us to draw to the canvas

file.onchange = () => {
  // makes the function run whenever you upload a file
  if (!file.files.length) return; // only run if a file was selected

  audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let dataBar; // frequency data
let max_data;

let dataWave;

audio.onplay = () => {
  // upon playing the song
  if (!audioCtx) {
    // make sure everything is only initialized once
    audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

    const source = audioCtx.createMediaElementSource(audio); // audio source
    analyzer = audioCtx.createAnalyser();

    source.connect(analyzer); // connect analyzer to the audio
    analyzer.connect(audioCtx.destination); // send to your speakers

    analyzer.fftSize = 256; // scary fast fourier transform, the math that lets this happen
    analyzer.smoothingTimeConstant = 0.95;

    dataBar = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!
    dataWave = new Uint8Array(analyzer.fftSize);

    max_data = new Float32Array(dataBar.length);
    max_data = max_data.fill(5);
    drawBar();
    drawWave();
  }

  audioCtx.resume();
};

function drawBar() {
  // define a function called 'draw'
  analyzer.getByteFrequencyData(dataBar);

  ctxBar.clearRect(0, 0, canvasBar.width, canvasBar.height); // clear any other rectangles

  const barWidth = canvasBar.width / dataBar.length; // define a bar width

  for (let i = 0; i < dataBar.length; i++) {
    // loop through all frequencies in our data
    const height = (dataBar[i] / 255) * canvasBar.height;
    if (dataBar[i] >= max_data[i]) {
      max_data[i] = dataBar[i];
    } else {
      max_data[i] = Math.max(3, max_data[i] - 0.2);
    }
    ctxBar.fillStyle = `hsl(${(i / dataBar.length) * 360 + 5}, 80%, 60%)`;
    ctxBar.fillRect(i * barWidth, canvasBar.height - height, barWidth - 1, height); // create one bar!

    const max_height = (max_data[i] / 255) * canvasBar.height;
    ctxBar.fillStyle = "green";
    ctxBar.fillRect(i * barWidth, canvasBar.height - max_height, barWidth - 1, 3); // create one bar!
  }
  requestAnimationFrame(drawBar);
}

function drawWave() {
  const centerX = canvasWave.width / 2;
  const centerY = canvasWave.height / 2;
  const gradient = ctxWave.createRadialGradient(
    centerX,
    centerY,
    canvasWave.width / 8,
    centerX,
    centerY,
    canvasWave.width / 2,
  );
  gradient.addColorStop(0, "hsl(280, 90%, 60%)"); // Deep inward trough (purple)
  gradient.addColorStop(0.35, "hsl(200, 90%, 55%)"); // Baseline silence (blue/cyan)
  gradient.addColorStop(0.7, "hsl(140, 85%, 55%)"); // Medium wave (green)
  gradient.addColorStop(1, "hsl(10, 95%, 60%)");

  analyzer.getByteTimeDomainData(dataWave);

  ctxWave.clearRect(0, 0, canvasWave.width, canvasWave.height);

  ctxWave.lineWidth = 3;

  ctxWave.beginPath();
  ctxWave.strokeStyle = gradient;

  for (let i = 0; i < dataWave.length; i++) {
    const r = ((dataWave[i] / 255) * canvasWave.height) / 2;
    const theta = Math.PI * (i / dataWave.length);
    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta);
    if (i == 0) {
      ctxWave.moveTo(canvasWave.width / 2 + x, canvasWave.height / 2 + y);
    } else {
      ctxWave.lineTo(canvasWave.width / 2 + x, canvasWave.height / 2 + y);
    }
  }
  for (let i = dataWave.length - 1; i >= 0; i--) {
    const r = ((dataWave[i] / 255) * canvasWave.height) / 2;
    const theta = Math.PI * (2 - i / dataWave.length);
    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta);

    ctxWave.lineTo(canvasWave.width / 2 + x, canvasWave.height / 2 + y);
  }
  ctxWave.closePath();
  ctxWave.stroke();
  requestAnimationFrame(drawWave);
}
