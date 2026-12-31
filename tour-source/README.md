# Venue tour: how it is made

The page in `public/venue-tour/` shows the ground plan approved on 1 January 2027. It keeps the people, trees, sky, song, drone and walking controls of the first tour (commit 759b879) and replaces the ground itself.

Order of work:

1. `geo.py`: all positions in feet. Change the plan here first.
2. `app.html` + `build.py`: the ground as shapes.
3. `mkexport.py`: takes the shapes out, puts sponsor boards on the stalls.
4. `bake.py`: works out day and night light (about 7 minutes).
5. `layout.py`: people, walking routes, where a visitor can walk.
6. `pack.py`: writes `data/tour.bin.gz` and the light pictures.
7. `patch.py`: builds `tour.js`, `tour.css` and `index.html` from the first tour plus `world.js`.

Do not edit `public/venue-tour/tour.js` by hand and do not publish an older build over it.

Sponsor stalls: One Health is A1, beside the main gate. The other 25 follow the same order as the first tour: A2 to A13, then B1 to B8 and C1, then A14 to A17 south of the gate. The rule is `SPA` in `mkexport.py`.
