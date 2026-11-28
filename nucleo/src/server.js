import { app } from './app.js';
import { PORTA } from './config/ambiente.js';

app.listen(PORTA, () => console.log(`Tamagotchi Online em http://localhost:${PORTA}`));
