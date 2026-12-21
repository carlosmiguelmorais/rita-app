# Rita App

A simple frontend web app built with HTML, CSS and plain JavaScript (no frameworks, no build step).

## Features

- Add, complete and delete tasks
- Filter tasks: All / Active / Completed
- Clear all completed tasks at once
- Tasks are saved in the browser's `localStorage`, so they persist after a reload

## Project structure

```
rita-app/
  index.html   - page markup
  styles.css   - styling
  app.js       - application logic
  README.md
```

## Running

Open `index.html` in any modern browser (double-click it, or right-click > Open With > Web Browser in Eclipse).

Optionally, serve it with a local web server, for example:

```
python -m http.server 8080
```

Then visit http://localhost:8080
