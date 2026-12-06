/**
 * Sets data-theme before the first paint so there is no flash of the wrong theme.
 * A saved choice wins; otherwise the site opens in Ousia, the dark theme.
 * Also sets the browser's toolbar colour to the right canvas once the page is parsed.
 */
const script = `(function(){var t="dark";try{var s=localStorage.getItem("theme");if(s==="light"||s==="dark")t=s}catch(e){}var d=document.documentElement;d.dataset.theme=t;if(t==="light")document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#f4f7fa")})})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
