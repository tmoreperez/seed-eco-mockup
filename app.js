// Seed.eco concept mock-up.
// Example listings: species and localities are real (species native to the
// listed area; coordinates are the nearby town). Prices and sellers are examples.
// The demo ranks by geographic (great-circle) distance as a STAND-IN for
// climate distance. The real tool uses the Zone Matcher 9-variable method.

const LOTS = [
  { common: "Oregon white oak", sci: "Quercus garryana", form: "Tree", place: "near Corvallis, OR", lat: 44.5646, lon: -123.2620, price: 18 },
  { common: "Oregon white oak", sci: "Quercus garryana", form: "Tree", place: "near Hood River, OR", lat: 45.7054, lon: -121.5215, price: 18 },
  { common: "Douglas-fir", sci: "Pseudotsuga menziesii", form: "Tree", place: "near Oakridge, OR", lat: 43.7465, lon: -122.4617, price: 24 },
  { common: "Douglas-fir", sci: "Pseudotsuga menziesii", form: "Tree", place: "near Tillamook, OR", lat: 45.4562, lon: -123.8440, price: 24 },
  { common: "Ponderosa pine", sci: "Pinus ponderosa", form: "Tree", place: "near Sisters, OR", lat: 44.2910, lon: -121.5492, price: 22 },
  { common: "Western redcedar", sci: "Thuja plicata", form: "Tree", place: "near Darrington, WA", lat: 48.2551, lon: -121.6018, price: 26 },
  { common: "Common camas", sci: "Camassia quamash", form: "Herb", place: "near Eugene, OR", lat: 44.0521, lon: -123.0868, price: 12 },
  { common: "Common camas", sci: "Camassia quamash", form: "Herb", place: "near Tenino, WA", lat: 46.8565, lon: -122.8529, price: 12 },
  { common: "Roemer's fescue", sci: "Festuca roemeri", form: "Grass", place: "near Tenino, WA", lat: 46.8565, lon: -122.8529, price: 10 },
  { common: "Blue wildrye", sci: "Elymus glaucus", form: "Grass", place: "near Corvallis, OR", lat: 44.5646, lon: -123.2620, price: 9 },
  { common: "Idaho fescue", sci: "Festuca idahoensis", form: "Grass", place: "near Ellensburg, WA", lat: 46.9965, lon: -120.5478, price: 10 },
  { common: "Big sagebrush", sci: "Artemisia tridentata", form: "Shrub", place: "near Burns, OR", lat: 43.5863, lon: -119.0541, price: 14 },
  { common: "Little bluestem", sci: "Schizachyrium scoparium", form: "Grass", place: "near Manhattan, KS", lat: 39.1836, lon: -96.5717, price: 8 },
  { common: "Purple prairie clover", sci: "Dalea purpurea", form: "Herb", place: "near Ames, IA", lat: 42.0308, lon: -93.6319, price: 11 },
];

const map = L.map("map", { scrollWheelZoom: false }).setView([44.5, -118], 5);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const speciesSel = document.getElementById("species");
const radius = document.getElementById("radius");
const radiusOut = document.getElementById("radiusOut");
const results = document.getElementById("results");
const hint = document.getElementById("hint");

[...new Set(LOTS.map(l => l.common))].sort().forEach(name => {
  const sci = LOTS.find(l => l.common === name).sci;
  speciesSel.add(new Option(`${name} (${sci})`, name));
});

const lotLayer = L.layerGroup().addTo(map);
let site = null, siteMarker = null, circle = null;

function km(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function escape(s) {
  return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function render() {
  radiusOut.textContent = radius.value;
  lotLayer.clearLayers();
  results.innerHTML = "";
  const sp = speciesSel.value;
  let lots = LOTS.filter(l => !sp || l.common === sp);

  if (site) {
    lots = lots.map(l => ({ ...l, d: km(site, l) }))
      .filter(l => l.d <= +radius.value)
      .sort((a, b) => a.d - b.d);
    if (circle) circle.setRadius(radius.value * 1000);
    hint.textContent = lots.length
      ? `${lots.length} example lot${lots.length > 1 ? "s" : ""} within ${radius.value} km (distance stand-in for climate match).`
      : "No example lots in range. Try widening the distance or choosing all species.";
  }

  lots.forEach(l => {
    const m = L.circleMarker([l.lat, l.lon], { radius: 7, color: "#224f3a", fillColor: "#2f6b4f", fillOpacity: 0.85, weight: 2 })
      .bindPopup(`<strong>${escape(l.common)}</strong><br><em>${escape(l.sci)}</em><br>${escape(l.place)}<br>$${l.price} / packet (example)`)
      .addTo(lotLayer);
    const div = document.createElement("div");
    div.className = "lot";
    div.innerHTML = `<div class="sp">${escape(l.common)}</div>
      <div class="sci">${escape(l.sci)} · ${escape(l.form)}</div>
      <div class="meta"><span>${escape(l.place)}</span>
      <span class="dist">${l.d !== undefined ? Math.round(l.d) + " km" : "$" + l.price}</span></div>`;
    div.onclick = () => { map.setView([l.lat, l.lon], 8); m.openPopup(); };
    results.appendChild(div);
  });
}

map.on("click", e => {
  site = { lat: e.latlng.lat, lon: e.latlng.lng };
  if (siteMarker) siteMarker.remove();
  if (circle) circle.remove();
  siteMarker = L.marker(e.latlng).addTo(map).bindTooltip("Your planting site", { permanent: false });
  circle = L.circle(e.latlng, { radius: radius.value * 1000, color: "#2f6b4f", weight: 1, fillOpacity: 0.06 }).addTo(map);
  render();
});
speciesSel.onchange = render;
radius.oninput = render;
render();
