import type { PageId } from "../shared/routes.ts";
export function shell(page: PageId, title: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#008080">
<meta name="description" content="Jurina's personal homepage on a Windows 98 desktop. Music, flight simulation, projects and photos.">
<title>${title}</title>
<link rel="icon" href="assets/icons/internet-explorer-32x32.png">
<link rel="stylesheet" href="ui/98.css">
<link rel="stylesheet" href="desktop.css">
<script src="desktop.js" defer></script>
</head>
<body data-page="${page}">
<div id="power-screen" data-phase="boot" tabindex="-1"><div class="power-image"><img alt="Microsoft Windows 98" src="assets/power/boot.png" fetchpriority="high"></div></div>
<dialog id="power-dialog" class="window" aria-label="Shut Down Windows"></dialog>
<dialog id="taskbar-options" class="window" aria-label="Taskbar"></dialog>
<div id="volume-panel" class="window" role="dialog" aria-labelledby="volume-caption" hidden>
  <label for="volume-level" class="volume-caption" id="volume-caption" data-volume-label>Volume</label>
  <span class="volume-scale" aria-hidden="true"></span><div class="volume-slider"><input type="range" min="0" max="100" value="75" id="volume-level" aria-orientation="vertical"></div>
  <div class="volume-mute"><input type="checkbox" id="volume-mute"><label for="volume-mute" data-mute-label>Mute</label></div>
</div>
<main id="desktop" aria-label="Desktop">
  <nav id="shortcuts" aria-label="Desktop icons"></nav>
  <div id="windows"></div>
</main>
<div id="popup" class="window popup" hidden></div>
<footer class="taskbar" aria-label="Taskbar">
  <button id="start" class="start" aria-expanded="false"><img src="assets/start.png" width="16" height="14" alt=""> <strong>Start</strong></button>
  <div class="grip" aria-hidden="true"></div>
  <div id="quicklaunch" class="quicklaunch"></div>
  <div class="grip second-grip" aria-hidden="true"></div>
  <form id="task-address" class="extra-bar" hidden><label for="task-url">Address</label><input id="task-url"></form>
  <button class="extra-bar" id="task-links" hidden>Links</button><button class="extra-bar" id="task-desktop" hidden>Desktop</button>
  <div id="tasks" class="tasks"></div>
  <div class="tray"><button id="language" title="Language" aria-label="Language" aria-expanded="false">EN</button><button id="sound" type="button" aria-label="Volume" aria-controls="volume-panel" aria-haspopup="dialog" aria-expanded="false"></button><button id="clock" title="Date and time"><time></time></button></div>
</footer>
<noscript><style>#power-screen{display:none}</style><div class="window no-js"><p>Enable JavaScript to open the Windows 98 desktop.</p><a href="../">Jurina's Homepage</a></div></noscript>
</body>
</html>`;
}
