# Jurina's Homepage · Windows 98

The Windows 98 edition of the homepage. It is a standalone TypeScript project and needs Node.js 24 or later.

```sh
npm ci
npm run check
npm run build
python -m http.server 5198 --bind 127.0.0.1 --directory dist
```

The build goes to `dist/98/`. Open `http://127.0.0.1:5198/98/` in a browser to preview it.

- `src/client/`: windows, the Start menu, shortcut menus, desktop icons, property sheets, folder history, line-by-line scrolling and system sounds.
- `src/site/`: templates for the desktop and the five pages.
- `src/styles/`: styles, split by area of the screen.
- `src/shared/`: project links, routes, and the English and Japanese copy.
- `src/build/build.ts`: bundles the pages, scripts, 98.css, local fonts, images and WAV sounds.

## Controls

- In a folder, Alt+← goes back, Alt+→ goes forward, and Alt+↑ or Backspace goes up one level. Internet Explorer's Back and Forward buttons each have a history drop-down next to them.
- Right-click empty desktop space for the Windows 98 desktop menu: Active Desktop, Arrange Icons, Line Up Icons, Refresh, Paste, Paste Shortcut, New and Properties. New creates a folder, shortcut, bitmap, text document or wave sound. Properties opens Display Properties, where you can change the wallpaper.
- Right-click a desktop icon for the menu that icon has in Windows 98. Files you create can be renamed, copied and sent to the desktop as a shortcut, and deleting one moves it to the Recycle Bin. F2 renames, Delete deletes and F5 refreshes. New files are gone after a page reload.
- Every system icon opens its own Windows 98 property sheet: System Properties, Network, Internet Properties and Recycle Bin Properties. The Recycle Bin settings for deleting without confirmation or bypassing the bin take effect. Click the ? button in a sheet's title bar, then click a control, for What's This? help.
- Each command in a shortcut menu has an underlined letter; press that letter to run it. Shift+F10 or the Menu key opens the shortcut menu for the focused item.
- Right-click empty taskbar space to arrange windows, toggle toolbars or open Taskbar Properties. Right-click a taskbar button to control its window.
- Click the speaker in the tray to change the volume or mute. Start ▸ Shut Down… shuts down or restarts.

## Sounds

Events the Windows 98 "Windows Default" sound scheme assigns use its files: startup (The Microsoft Sound), shutdown, Start Navigation, Default sound, Asterisk/Exclamation/Critical Stop and Empty Recycle Bin. Events that scheme leaves silent (menus, opening, closing, minimizing, maximizing and restoring windows, and Question) use the Utopia scheme from the Windows 98 CD. Browsers block audio until the first click or key press, so the startup sound may wait for it.

## Asset sources

- UI library: [98.css 0.1.21](https://github.com/jdan/98.css)
- Clouds wallpaper, classic icons, and toolbar and message box icons: [the images folder of 98.js](https://github.com/1j01/98/tree/master/images)
- Windows 98 sounds: [the Windows 98 sound set on the Internet Archive](https://archive.org/details/windows98microsoftplus-sounds)
- The startup and shutdown screens and the IE 4 toolbar follow the [Windows 98 screenshot archive](https://guidebookgallery.org/screenshots/win98); the taskbar volume pop-up follows the [Windows 98 SE volume control](https://guidebookgallery.org/screenshots/volume#win98se)

The homepage copy, project links and photos come from the original site.
