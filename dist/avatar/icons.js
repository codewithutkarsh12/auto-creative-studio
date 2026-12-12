// Original 24-unit stroke icons. Callers pass only internal identifiers.
const paths = {
 pointer:'M4 3l16 9-7 2-3 7z',
 bot:'M12 3v3M9 12v3m6-3v3M9 6h6q6 0 6 6v3q0 6-6 6H9q-6 0-6-6v-3q0-6 6-6Z',
 layers:'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
 code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',close:'M6 6l12 12M18 6L6 18',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
 star:'M12 2.7l2.96 5.89 6.54.97-4.74 4.6 1.13 6.5L12 17.57l-5.89 3.1 1.13-6.5L2.5 9.56l6.54-.97Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',up:'M6 15l6-6 6 6',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',shrink:'M9 4v5H4m11-5v5h5m0 6h-5v5M4 15h5v5',
 link:'M9 15l6-6m-9 2-2 2a5 5 0 0 0 7 7l3-3m-4-10 3-3a5 5 0 0 1 7 7l-2 2',
 reset:'M4 4v6h6M4 10a8 8 0 1 1 .3 5',restart:'M5 5v14m14-14L8 12l11 7z',
 play:'M7 4l12 8-12 8z',pause:'M7 5h3v14H7zm7 0h3v14h-3z',
 idle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 10v4m6-4v4',
 thinking:'M9 4H8a6 6 0 0 0-6 6v1a6 6 0 0 0 4 5.66V21l5-4h5a6 6 0 0 0 6-6v-1a6 6 0 0 0-6-6H9ZM7.5 10.5h.1m4.4 0h.1m4.4 0h.1',
 working:'M3 13h3l3-9 5 16 3-10 2 3h2',
 waiting:'M5 3h14M5 21h14M7 3v4l5 5 5-5V3M7 21v-4l5-5 5 5v4',
 blocked:'M12 8v5m0 3h.01M10 3h4l7 7v4l-7 7h-4l-7-7v-4Z',
 done:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
 neutral:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 10v1m6-1v1m-6 4h6',
 happy:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 10q1-2 2 0m4 0q1-2 2 0M8 14q4 5 8 0',
 plus:'M5 12h14M12 5v14',upload:'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5',
 down:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 arrow:'M6 18L18 6M8 6h10v10',rename:'M4 16L16 4l4 4L8 20H4zm9-9 4 4',delete:'M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
export function icon(id) {
 const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('aria-hidden','true');
 const path = document.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d',paths[id]);
 if (id==='play'||id==='pause') path.setAttribute('fill','currentColor');
 svg.append(path);
 return svg;
}
