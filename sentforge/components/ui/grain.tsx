/** Fixed film-grain overlay. Adds the "authentic / imperfect" texture that
 *  kills the sterile look. Pure CSS (SVG noise), no JS, hidden for reduced
 *  motion. Rendered once in the root layout. */
export function Grain() {
  return <div className="grain" aria-hidden />;
}
