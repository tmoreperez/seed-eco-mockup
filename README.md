# Seed.eco (concept mock-up)

A simple static mock-up of **Seed.eco**, a Pacific Northwest (BC, WA, OR, ID, MT, CA) marketplace for native seed ranked by how well each seed lot's origin climate matches a planting site's *future* climate.

**This is a demo.** The listings are examples: species and localities are real, but prices and sellers are not. The map ranks by geographic distance as a stand-in for climate distance.

## View locally
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

## Credits
- Matching method: Zone Matcher (Shalev et al., *Ecosphere* 2026, doi:10.1002/ecs2.70570)
- Climate data: ClimateNA (Wang et al. 2016), via [climr](https://bcgov.github.io/climr)
- Map: [Leaflet](https://leafletjs.com), tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
