import fs from "fs";
const U = "https://trips-98e9555f.base44.app/api/trip";
const call = async (b) => { const r = await fetch(U, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j)); return j; };
const seed = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const out = [];
for (const t of seed.trips) {
  const { _events, editKey, viewKey, ...trip } = t;
  const r = await call({ op: "create", trip });
  const key = r.trip.editKey;
  for (const e of _events) { const ev = { ...e }; if (ev.lat == null) { delete ev.lat; delete ev.lng; } if (!ev.end) delete ev.end; await call({ op: "saveEvent", key, event: ev }); }
  const l = await call({ op: "load", key });
  out.push({ name: t.name, id: r.trip.id, editKey: key, viewKey: r.trip.viewKey, events: l.events.length, flights: l.trip.flights.length, ideas: l.trip.ideas.length });
}
console.log(JSON.stringify(out, null, 1));
