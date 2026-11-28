export const pagesStyles = /* css */ `
.web {
  font:
    14px/1.42 "Times New Roman",
    "Yu Mincho",
    serif;
  color: #111;
  background: #fff;
  height: 100%;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
}
.web a,
.web a:visited,
.simple a {
  color: #000080;
  text-decoration: underline;
}
.web a:hover,
.simple a:hover {
  color: #a40000;
}
.masthead {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px 11px;
  background: #031e50;
  color: white;
  border-bottom: 3px double #9bb5d1;
}
.web-mark {
  width: 32px;
  height: 32px;
}
.masthead h1 {
  margin: 0;
  font:
    700 26px/1.15 Georgia,
    "Times New Roman",
    serif;
  color: white;
  letter-spacing: -0.75px;
}
.web-layout {
  display: grid;
  grid-template-columns: 135px minmax(0, 1fr);
  min-height: 0;
  flex: 1;
  grid-template-rows: minmax(0, 1fr);
}
.page-nav {
  background: #e8edf2;
  border-right: 1px solid #8b9eb4;
  padding: 15px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-label {
  margin: 0 0 3px;
  font: bold 11px var(--pixel);
  color: #35465d;
}
.page-nav a {
  font: 11px/1.25 var(--pixel);
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
  padding: 3px 4px;
}
.page-nav a.current {
  background: #d0dbe7;
  color: #000;
  text-decoration: none;
  font-weight: bold;
  box-shadow:
    inset 1px 1px #9fadc0,
    inset -1px -1px white;
}
.web-content {
  scroll-behavior: auto;
  overflow-anchor: none;
  touch-action: pan-x pinch-zoom;
  padding: 17px 19px 13px;
  min-width: 0;
}
.web h2 {
  font:
    700 26px/1.12 Georgia,
    "Times New Roman",
    "Yu Mincho",
    serif;
  color: #071f4b;
  letter-spacing: -0.55px;
  margin: 0 0 8px;
}
.web h3 {
  font:
    bold 17px/1.2 "Times New Roman",
    serif;
  margin: 0 0 3px;
}
.web p {
  margin: 4px 0 8px;
}
.intro {
  display: flex;
  align-items: center;
  gap: 17px;
  margin-bottom: 13px;
}
.portrait {
  margin: 0;
  text-align: center;
  flex: none;
  width: 90px;
}
.portrait img {
  display: block;
  image-rendering: pixelated;
  width: 90px;
  height: 90px;
  border: 3px ridge #c0c0c0;
}
.portrait figcaption {
  font:
    10px/1.25 Arial,
    sans-serif;
  margin: 3px -4px 0;
}
.intro h2 {
  font-size: 32px;
}
.socials,
.link-row {
  display: flex;
  gap: 0 10px;
  flex-wrap: wrap;
}
.socials {
  font-size: 13px;
  margin-top: 8px;
}
.section-cap {
  font:
    bold 15px "Times New Roman",
    serif;
  color: #132c56;
  border-bottom: 1px solid #869ab2;
  padding-bottom: 3px;
  margin: 10px 0 4px;
}
.interest-item {
  display: grid;
  grid-template-columns: 20px 1fr;
  gap: 0 7px;
  align-items: start;
  padding: 4px 0;
}
.interest-item img {
  margin-top: 2px;
}
.interest-item b {
  font: bold 11px var(--pixel);
  color: #132b50;
}
.interest-item p {
  margin: 0;
  font-size: 13px;
}
.web-footer {
  font:
    10px/1.5 Arial,
    sans-serif;
  color: #445266;
  border-top: 1px solid #bcc8d2;
  padding-top: 6px;
  margin-top: 9px;
}
.items {
  margin-top: 10px;
}
.entry {
  border-top: 1px solid #b3bdc9;
  padding: 10px 0;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.entry > img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}
.entry p {
  margin: 3px 0 5px;
}
.entry .link-row {
  font-size: 13px;
}
.music-entry > img {
  width: 60px;
  height: 60px;
  object-fit: cover;
}
.music-entry > img.pixel {
  width: 32px;
  height: 32px;
  margin: 10px 14px;
}
.mail-list dt {
  font-weight: bold;
  color: #263d5b;
  margin: 12px 0 3px;
}
.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
  gap: 9px;
}
.thumb {
  width: 100%;
  min-width: 0;
  padding: 4px;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 3px;
}
.thumb img {
  width: 100%;
  height: 58px;
  object-fit: cover;
}
.thumb span {
  color: #000;
  text-shadow: none;
}
.photo-view {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 0;
  flex: 1;
}
.photo-stage {
  min-height: 0;
  flex: 1;
  background: #444;
  display: grid;
  place-items: center;
  padding: 2px;
  overflow: hidden;
}
.photo-stage img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  min-height: 0;
}
.photo-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 3px;
}
.folder-view {
  padding: 13px;
  display: flex;
  align-content: flex-start;
  align-items: flex-start;
  gap: 10px;
  flex-wrap: wrap;
}
.folder-item,
.folder-item:not(:disabled):hover {
  display: grid;
  justify-items: center;
  gap: 5px;
  width: 80px;
  padding: 5px;
  background: none;
  box-shadow: none;
  color: #000;
  text-shadow: none;
}
.folder-item:focus-visible {
  outline: 1px dotted #000;
}
.simple {
  padding: 12px;
  font: 12px/1.55 var(--pixel);
}
.simple h2 {
  font-size: 14px;
  margin: 0 0 8px;
}
.simple p {
  margin: 5px 0 10px;
}
.simple dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 5px 15px;
}
.simple dd {
  margin: 0;
}
`;
