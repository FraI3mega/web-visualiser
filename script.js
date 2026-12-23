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
  analyzer.getByteTimeDomainData(dataWave);

  ctxWave.clearRect(0, 0, canvasWave.width, canvasWave.height);

  ctxWave.lineWidth = 2;
  const pointSpace = canvasWave.width / dataWave.length;

  ctxWave.beginPath();

  ctxWave.moveTo(0, (dataWave[0] / 255) * canvasWave.height);
  for (let i = 1; i < dataWave.length; i++) {
    ctxWave.lineTo(i * pointSpace, (dataWave[i] / 255) * canvasWave.height);
  }
  ctxWave.stroke();
  requestAnimationFrame(drawWave);
}
