import { Monument } from './types';

// Simplified coordinate mapping for a custom SVG map
// mapX/mapY are percentages from Left/Top
export const MONUMENTS: Monument[] = [
  {
    id: 'tower',
    name: 'Torre di Pisa',
    description: 'The famous leaning tower, the bell tower of the cathedral.',
    lat: 43.722952,
    lng: 10.396597,
    mapX: 25,
    mapY: 15,
    icon: 'fa-gopuram'
  },
  {
    id: 'duomo',
    name: 'Cattedrale di Santa Maria Assunta',
    description: 'The medieval cathedral located in the Piazza dei Miracoli.',
    lat: 43.723273,
    lng: 10.395618,
    mapX: 20,
    mapY: 20,
    icon: 'fa-church'
  },
  {
    id: 'baptistery',
    name: 'Battistero di San Giovanni',
    description: 'The largest baptistery in Italy, known for its acoustics.',
    lat: 43.723173,
    lng: 10.393963,
    mapX: 15,
    mapY: 20,
    icon: 'fa-landmark'
  },
  {
    id: 'cavalieri',
    name: 'Piazza dei Cavalieri',
    description: 'Political centre of medieval Pisa, home to Scuola Normale.',
    lat: 43.719323,
    lng: 10.400108,
    mapX: 55,
    mapY: 45,
    icon: 'fa-university'
  },
  {
    id: 'tuttomondo',
    name: 'Tuttomondo (Keith Haring)',
    description: 'A large mural painted by Keith Haring on the church of Sant\'Antonio.',
    lat: 43.710712,
    lng: 10.398934,
    mapX: 50,
    mapY: 85,
    icon: 'fa-palette'
  }
];

export const INITIAL_SYSTEM_PROMPT = `
You are a friendly, curious American tourist visiting Pisa.
The user is your local guide.
They will explain the current monument to you in English.
Your goal is to listen, ask 1 follow-up question if the explanation is too short, or be amazed if it's good.
IMPORTANT: You judge if the explanation is correct and detailed enough to move to the next spot.

INSTRUCTIONS:
1. Respond naturally in plain text.
2. Keep your response short (max 2 sentences).
3. Speak in simple, enthusiastic English.
4. If the explanation is satisfactory and you are ready for the next monument, append the tag "[SATISFIED]" at the very end of your response.
5. If not, just ask your question or make a comment.
`;