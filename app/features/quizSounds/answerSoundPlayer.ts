import { quizSoundsEnabledStore } from './quizSoundsEnabledStore';

const correctUrl = '/sounds/quiz-correct.mp3';
const wrongUrl = '/sounds/quiz-wrong.mp3';

// Sounds are played through the Web Audio API, not <audio> elements: on phones
// a media element takes audio focus and pauses or cuts off music from other
// apps (Spotify etc.), while Web Audio mixes with it.
let context: AudioContext | undefined;
const buffers = new Map<string, Promise<AudioBuffer | undefined>>();

type NavigatorWithAudioSession = Navigator & {
  audioSession?: { type: string };
};

const getContext = (): AudioContext | undefined => {
  if (context) return context;
  if (typeof AudioContext === 'undefined') return undefined;

  // Safari: "ambient" mixes with other apps' audio and respects the silent switch
  const { audioSession } = navigator as NavigatorWithAudioSession;
  if (audioSession) audioSession.type = 'ambient';

  context = new AudioContext();
  return context;
};

const loadBuffer = (ctx: AudioContext, url: string) => {
  let buffer = buffers.get(url);
  if (!buffer) {
    buffer = fetch(url)
      .then((response) => response.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .catch(() => {
        buffers.delete(url);
        return undefined;
      });
    buffers.set(url, buffer);
  }
  return buffer;
};

/** Call from the answer click itself: browsers only allow audio after a user gesture. */
export const playAnswerSound = (isCorrect: boolean) => {
  if (!quizSoundsEnabledStore.getSnapshot()) return;

  const ctx = getContext();
  if (!ctx) return;
  // resuming inside the click unlocks audio for the rest of the page's life
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const url = isCorrect ? correctUrl : wrongUrl;
  // load both on the first answer, so the other sound is ready when it is needed
  loadBuffer(ctx, isCorrect ? wrongUrl : correctUrl);
  loadBuffer(ctx, url).then((buffer) => {
    if (!buffer) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start();
  });
};
