import { createFileRoute } from "@tanstack/react-router";

// Calendar feed for a trip: /api/ics?k=<view or edit key>. Calendar apps
// subscribe to it (webcal://) and refresh it on their own, so plans added in
// the planner show up in everyone's calendar. Read-only; access by secret key.

const AP_TZ = {
  SEA: "America/Los_Angeles", PDX: "America/Los_Angeles", SFO: "America/Los_Angeles", OAK: "America/Los_Angeles", SJC: "America/Los_Angeles", LAX: "America/Los_Angeles",
  BUR: "America/Los_Angeles", LGB: "America/Los_Angeles", SNA: "America/Los_Angeles", ONT: "America/Los_Angeles", SAN: "America/Los_Angeles", PSP: "America/Los_Angeles",
  LAS: "America/Los_Angeles", GEG: "America/Los_Angeles", PHX: "America/Phoenix", SLC: "America/Denver", DEN: "America/Denver", BOI: "America/Boise", ANC: "America/Anchorage",
  HNL: "Pacific/Honolulu", OGG: "Pacific/Honolulu", KOA: "Pacific/Honolulu", LIH: "Pacific/Honolulu", DFW: "America/Chicago", AUS: "America/Chicago", IAH: "America/Chicago",
  MSP: "America/Chicago", ORD: "America/Chicago", ATL: "America/New_York", MCO: "America/New_York", MIA: "America/New_York", JFK: "America/New_York", EWR: "America/New_York",
  LGA: "America/New_York", BOS: "America/New_York", IAD: "America/New_York", DCA: "America/New_York", YVR: "America/Vancouver", YYZ: "America/Toronto",
  MEX: "America/Mexico_City", CUN: "America/Cancun", SJD: "America/Mazatlan", PVR: "America/Mexico_City", HND: "Asia/Tokyo", NRT: "Asia/Tokyo", KIX: "Asia/Tokyo",
  ITM: "Asia/Tokyo", FUK: "Asia/Tokyo", CTS: "Asia/Tokyo", OKA: "Asia/Tokyo", ICN: "Asia/Seoul", GMP: "Asia/Seoul", TPE: "Asia/Taipei", HKG: "Asia/Hong_Kong",
  PVG: "Asia/Shanghai", PEK: "Asia/Shanghai", MNL: "Asia/Manila", SIN: "Asia/Singapore", KUL: "Asia/Kuala_Lumpur", BKK: "Asia/Bangkok", SGN: "Asia/Ho_Chi_Minh",
  HAN: "Asia/Ho_Chi_Minh", CGK: "Asia/Jakarta", DPS: "Asia/Makassar", SUB: "Asia/Jakarta", YIA: "Asia/Jakarta", SYD: "Australia/Sydney", MEL: "Australia/Melbourne",
  AKL: "Pacific/Auckland", DXB: "Asia/Dubai", DOH: "Asia/Qatar", LHR: "Europe/London", LGW: "Europe/London", CDG: "Europe/Paris", AMS: "Europe/Amsterdam",
  FRA: "Europe/Berlin", MUC: "Europe/Berlin", ZRH: "Europe/Zurich", FCO: "Europe/Rome", MAD: "Europe/Madrid", BCN: "Europe/Madrid", LIS: "Europe/Lisbon",
  CPH: "Europe/Copenhagen", IST: "Europe/Istanbul", KEF: "Atlantic/Reykjavik",
};
const US = new Set(["America/Los_Angeles", "America/Denver", "America/Phoenix", "America/Boise", "America/Chicago", "America/New_York", "America/Anchorage", "Pacific/Honolulu"]);

function tzOffset(tz, ms) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms));
  const g = (k) => +p.find((x) => x.type === k).value;
  return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"), g("second")) - ms;
}
function zoned(date, t, tz) {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = (t || "00:00").split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  try { let ms = guess - tzOffset(tz, guess); ms = guess - tzOffset(tz, ms); return new Date(ms); } catch { return new Date(guess); }
}
const stamp = (dt) => dt.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
const day = (d) => d.replace(/-/g, "");
const nextDay = (d) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
const toMin = (t) => { const [a, b] = (t || "0:0").split(":").map(Number); return a * 60 + (b || 0); };
const ap12 = (t) => { const [h, m] = t.split(":").map(Number); return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM"); };
const escText = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// Fold lines at 75 octets per RFC 5545.
function fold(line) {
  const enc = new TextEncoder(); if (enc.encode(line).length <= 75) return line;
  const out = []; let cur = "";
  for (const ch of line) { if (enc.encode(cur + ch).length > (out.length ? 74 : 75)) { out.push(cur); cur = ch; } else cur += ch; }
  out.push(cur); return out.join("\r\n ");
}

function buildIcs(trip, events, origin) {
  const now = stamp(new Date());
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//nino.studio//Trips//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-CALNAME:" + escText(trip.name), "X-WR-TIMEZONE:" + (trip.tz || "UTC"), "REFRESH-INTERVAL;VALUE=DURATION:PT3H", "X-PUBLISHED-TTL:PT3H"];
  const link = origin + "/#/t/" + trip.viewKey;
  const add = (o) => {
    L.push("BEGIN:VEVENT", "UID:" + o.uid + "@trips.nino.studio", "DTSTAMP:" + now);
    if (o.allDay) L.push("DTSTART;VALUE=DATE:" + day(o.date), "DTEND;VALUE=DATE:" + day(nextDay(o.date)));
    else L.push("DTSTART:" + stamp(o.start), "DTEND:" + stamp(o.end));
    L.push("SUMMARY:" + escText(o.title));
    if (o.place) L.push("LOCATION:" + escText(o.place));
    if (o.lat != null && o.lng != null) L.push(`GEO:${o.lat};${o.lng}`);
    L.push("DESCRIPTION:" + escText([o.note, "Trip plan: " + link].filter(Boolean).join("\n\n")), "URL:" + link);
    if (!o.allDay && o.alarm != null) L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + escText(o.title), "TRIGGER:-PT" + o.alarm + "M", "END:VALARM");
    L.push("END:VEVENT");
  };
  const tz = trip.tz || "UTC";
  for (const e of events) {
    if (e.allDay || !e.t) { add({ uid: e.id, allDay: true, date: e.date, title: e.title, place: e.place, note: e.note, lat: e.lat, lng: e.lng }); continue; }
    const start = zoned(e.date, e.t, tz);
    let dur = e.end ? (toMin(e.end) - toMin(e.t) + 1440) % 1440 : 60; if (!dur) dur = 60;
    add({ uid: e.id, start, end: new Date(start.getTime() + dur * 60e3), title: e.title, place: e.place, note: e.note, lat: e.lat, lng: e.lng, alarm: 30 });
  }
  for (const f of trip.flights || []) {
    if (!f.depDate || !f.dep) continue;
    const ftz = AP_TZ[f.from] || tz, ttz = AP_TZ[f.to] || tz;
    const intl = f.intl != null ? f.intl : !(US.has(ftz) && US.has(ttz)) && ftz !== ttz;
    const lead = f.lead || (intl ? 180 : 120);
    const dep = zoned(f.depDate, f.dep, ftz);
    const arr = f.arrDate && f.arr ? zoned(f.arrDate, f.arr, ttz) : new Date(dep.getTime() + 3600e3);
    const by = new Date(dep.getTime() - lead * 60e3);
    add({ uid: f.id + "-by", start: by, end: new Date(by.getTime() + 30 * 60e3), title: `Be at ${f.from} airport for ${f.no}`, place: f.from + " airport", note: `${lead / 60} hours before ${f.no} departs at ${ap12(f.dep)}.`, alarm: 60 });
    add({ uid: f.id, start: dep, end: arr, title: `${f.no} ${f.from} → ${f.to}`, place: f.from + " airport" + (f.term ? " Terminal " + String(f.term).replace(/^T/i, "") : ""), note: [f.note, "Times are local to each airport. Confirm in the airline app."].filter(Boolean).join("\n"), alarm: null });
  }
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n") + "\r\n";
}

export const Route = createFileRoute("/api/ics")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        const key = url.searchParams.get("k") || "";
        if (!/^[A-Za-z0-9]{12,40}$/.test(key)) return new Response("Not found", { status: 404 });
        const db = context.getBase44().asServiceRole.entities;
        let [trip] = await db.Trip.filter({ viewKey: key }, null, 1);
        if (!trip) [trip] = await db.Trip.filter({ editKey: key }, null, 1);
        if (!trip) return new Response("Not found", { status: 404 });
        const events = await db.Event.filter({ tripId: trip.id }, "date", 1000);
        const origin = request.headers.get("x-forwarded-host") ? "https://" + request.headers.get("x-forwarded-host") : url.origin;
        const body = buildIcs(trip, events, origin);
        const headers = { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" };
        if (url.searchParams.get("dl")) headers["Content-Disposition"] = `attachment; filename="${trip.name.replace(/[^\w .-]/g, "").trim() || "trip"}.ics"`;
        return new Response(body, { headers });
      },
    },
  },
});
