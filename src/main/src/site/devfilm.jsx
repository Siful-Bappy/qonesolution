// Dev only (/dev/film): the About film alone, full window, driven by window.__film.seek(seconds).
// Used by the video export script to render the film frame by frame into an MP4.
import { FilmPlayer } from './brandfilm.jsx';

export default function DevFilm() {
  return <div className="fixed inset-0 bg-[#050916]"><FilmPlayer exportMode /></div>;
}
