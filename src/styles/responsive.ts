export const responsiveStyles = /* css */ `
@media (max-width: 700px) {
  .web-layout {
    grid-template-columns: 112px minmax(0, 1fr);
  }
  .page-nav {
    padding: 10px 5px;
  }
  .web-content {
    padding: 13px 12px;
  }
  .tool {
    min-width: 42px;
  }
}
@media (max-width: 520px) {
  #shortcuts {
    gap: 3px;
  }
  .desk-icon,
  .desk-icon:not(:disabled):hover {
    width: 73px;
    min-height: 60px;
  }
  .toolbar-rule {
    margin: 0 1px;
  }
  .tool {
    min-width: 36px;
    padding: 2px 3px;
  }
  .toolbar {
    gap: 0;
  }
  .toolbar::before {
    margin-right: 1px;
  }
  .web-layout {
    display: flex;
    flex-direction: column;
  }
  .page-nav {
    flex: none;
  }
  .web-content {
    min-height: 0;
    flex: 1;
  }
  .page-nav {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 1px 4px;
    padding: 3px 6px;
    border-right: 0;
    border-bottom: 1px solid #8b9eb4;
  }
  .nav-label {
    display: none;
  }
  .page-nav a {
    min-height: 22px;
    gap: 3px;
    padding: 2px 3px;
    font-size: 10px;
  }
  .page-nav img {
    width: 12px;
    height: 12px;
  }
  .masthead {
    padding: 8px 10px;
    gap: 8px;
  }
  .masthead h1 {
    font-size: 22px;
  }
  .web-mark {
    width: 24px;
    height: 24px;
  }
  .intro {
    gap: 13px;
  }
  .intro h2 {
    font-size: 27px;
  }
  .portrait,
  .portrait img {
    width: 72px;
  }
  .portrait img {
    height: 72px;
  }
  .quicklaunch,
  .second-grip {
    display: none;
  }
  .status-zone {
    flex-basis: 93px;
  }
  .tray {
    padding: 0 3px;
    gap: 2px;
  }
  .start-menu .menu-item {
    min-height: 30px;
  }
}
@media (max-height: 450px) {
  .start-menu .menu-item {
    min-height: 21px;
    padding-block: 1px;
  }
  .start-menu .menu-item img {
    width: 18px;
    height: 18px;
  }
}
`;
