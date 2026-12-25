/** Sirena sintetizada: dos tonos que se alternan. Solo suena si el visitante lo pide. */
export function crearSirena() {
  const audio = new AudioContext();
  const volumen = audio.createGain();
  volumen.gain.value = 0;
  const filtro = audio.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 2600;
  const tono = audio.createOscillator();
  tono.type = "triangle";
  tono.frequency.value = 860;
  const vaiven = audio.createOscillator();
  vaiven.type = "square";
  vaiven.frequency.value = 1;
  const salto = audio.createGain();
  salto.gain.value = 110;
  vaiven.connect(salto).connect(tono.frequency);
  tono.connect(filtro).connect(volumen).connect(audio.destination);
  tono.start();
  vaiven.start();
  return {
    sonar(si: boolean) {
      if (si) void audio.resume();
      volumen.gain.setTargetAtTime(si ? 0.09 : 0, audio.currentTime, 0.08);
    },
    cerrar: () => void audio.close(),
  };
}
