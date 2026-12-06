import './ui/styles.css';
import { App } from './app/App';

const root = document.getElementById('app');
if (!root) throw new Error('過咩路: missing #app mount point');

const app = new App(root);
void app.boot();

if (import.meta.hot) {
  import.meta.hot.dispose(() => app.destroy());
}
