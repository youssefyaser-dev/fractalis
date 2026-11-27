# Fractalis

A Mandelbrot and Julia set explorer. Click or scroll to zoom in on any point, change the palette and the level of detail.

![Fractalis](docs/screenshots/seahorse.png)

## How it works
- `escape` iterates z = z squared plus c until the point leaves a circle of radius 2 or the iteration cap is hit. Julia sets use the same loop with the pixel as the start and a fixed constant.
- `smooth` turns the whole number of iterations into a continuous value, which removes the colour bands.
- `zoomAt` changes the view width and moves the centre so the point under the cursor stays where it was.

## Tests
Known members and non-members of the set, exact escape counts (the point 1 escapes after 3 steps), the real axis limits at -2 and 0.25, continuity of the smooth count, the pixel mapping, cursor-fixed zoom, palette interpolation, and deterministic output.

## Run
```
npm test
npm start   # http://localhost:8808
```
