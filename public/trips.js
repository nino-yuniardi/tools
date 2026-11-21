/* Trips — a no-login shared trip planner. Access is by secret link (#/t/<key>). */
(() => {
"use strict";

/* ---------------- reference data ---------------- */
// [name, short, tz, lat, lng, ride]
const AP = {
  SEA:["Seattle–Tacoma","SEA","America/Los_Angeles",47.4502,-122.3088],
  PDX:["Portland","PDX","America/Los_Angeles",45.5898,-122.5951],
  SFO:["San Francisco","SFO","America/Los_Angeles",37.6213,-122.3790],
  OAK:["Oakland","OAK","America/Los_Angeles",37.7126,-122.2197],
  SJC:["San José","SJC","America/Los_Angeles",37.3639,-121.9289],
  LAX:["Los Angeles","LAX","America/Los_Angeles",33.9416,-118.4085],
  BUR:["Hollywood Burbank","BUR","America/Los_Angeles",34.2007,-118.3585],
  LGB:["Long Beach","LGB","America/Los_Angeles",33.8177,-118.1516],
  SNA:["Orange County (John Wayne)","SNA","America/Los_Angeles",33.6762,-117.8675],
  ONT:["Ontario","ONT","America/Los_Angeles",34.0560,-117.6012],
  SAN:["San Diego","SAN","America/Los_Angeles",32.7338,-117.1933],
  PSP:["Palm Springs","PSP","America/Los_Angeles",33.8297,-116.5070],
  LAS:["Las Vegas","LAS","America/Los_Angeles",36.0840,-115.1537],
  PHX:["Phoenix Sky Harbor","PHX","America/Phoenix",33.4352,-112.0101],
  SLC:["Salt Lake City","SLC","America/Denver",40.7899,-111.9791],
  DEN:["Denver","DEN","America/Denver",39.8561,-104.6737],
  BOI:["Boise","BOI","America/Boise",43.5644,-116.2228],
  GEG:["Spokane","GEG","America/Los_Angeles",47.6199,-117.5338],
  ANC:["Anchorage","ANC","America/Anchorage",61.1743,-149.9963],
  HNL:["Honolulu","HNL","Pacific/Honolulu",21.3245,-157.9251],
  OGG:["Kahului (Maui)","OGG","Pacific/Honolulu",20.8986,-156.4305],
  KOA:["Kona","KOA","Pacific/Honolulu",19.7388,-156.0456],
  LIH:["Lihue (Kauai)","LIH","Pacific/Honolulu",21.9760,-159.3390],
  DFW:["Dallas–Fort Worth","DFW","America/Chicago",32.8998,-97.0403],
  AUS:["Austin","AUS","America/Chicago",30.1975,-97.6664],
  IAH:["Houston Bush","IAH","America/Chicago",29.9902,-95.3368],
  MSP:["Minneapolis–St Paul","MSP","America/Chicago",44.8848,-93.2223],
  ORD:["Chicago O'Hare","ORD","America/Chicago",41.9742,-87.9073],
  ATL:["Atlanta","ATL","America/New_York",33.6407,-84.4277],
  MCO:["Orlando","MCO","America/New_York",28.4312,-81.3081],
  MIA:["Miami","MIA","America/New_York",25.7959,-80.2870],
  JFK:["New York JFK","JFK","America/New_York",40.6413,-73.7781],
  EWR:["Newark","EWR","America/New_York",40.6895,-74.1745],
  LGA:["New York LaGuardia","LGA","America/New_York",40.7769,-73.8740],
  BOS:["Boston Logan","BOS","America/New_York",42.3656,-71.0096],
  IAD:["Washington Dulles","IAD","America/New_York",38.9531,-77.4565],
  DCA:["Washington National","DCA","America/New_York",38.8512,-77.0402],
  YVR:["Vancouver","YVR","America/Vancouver",49.1967,-123.1815],
  YYZ:["Toronto Pearson","YYZ","America/Toronto",43.6777,-79.6248],
  MEX:["Mexico City","MEX","America/Mexico_City",19.4361,-99.0719],
  CUN:["Cancún","CUN","America/Cancun",21.0365,-86.8771],
  SJD:["Los Cabos","SJD","America/Mazatlan",23.1518,-109.7210],
  PVR:["Puerto Vallarta","PVR","America/Mexico_City",20.6801,-105.2544],
  HND:["Tokyo Haneda","Haneda","Asia/Tokyo",35.5494,139.7798],
  NRT:["Tokyo Narita","Narita","Asia/Tokyo",35.7720,140.3929],
  KIX:["Osaka Kansai","KIX","Asia/Tokyo",34.4320,135.2304],
  ITM:["Osaka Itami","ITM","Asia/Tokyo",34.7855,135.4382],
  FUK:["Fukuoka","FUK","Asia/Tokyo",33.5859,130.4510],
  CTS:["Sapporo New Chitose","CTS","Asia/Tokyo",42.7752,141.6923],
  OKA:["Okinawa Naha","OKA","Asia/Tokyo",26.1958,127.6459],
  ICN:["Seoul Incheon","ICN","Asia/Seoul",37.4602,126.4407],
  GMP:["Seoul Gimpo","GMP","Asia/Seoul",37.5587,126.7945],
  TPE:["Taipei Taoyuan","TPE","Asia/Taipei",25.0797,121.2342],
  HKG:["Hong Kong","HKG","Asia/Hong_Kong",22.3080,113.9185],
  PVG:["Shanghai Pudong","PVG","Asia/Shanghai",31.1443,121.8083],
  PEK:["Beijing Capital","PEK","Asia/Shanghai",40.0799,116.6031],
  MNL:["Manila","MNL","Asia/Manila",14.5086,121.0198,"grab"],
  SIN:["Singapore Changi","SIN","Asia/Singapore",1.3644,103.9915,"grab"],
  KUL:["Kuala Lumpur","KUL","Asia/Kuala_Lumpur",2.7456,101.7072,"grab"],
  BKK:["Bangkok Suvarnabhumi","BKK","Asia/Bangkok",13.6900,100.7501,"grab"],
  SGN:["Ho Chi Minh City","SGN","Asia/Ho_Chi_Minh",10.8188,106.6519,"grab"],
  HAN:["Hanoi","HAN","Asia/Ho_Chi_Minh",21.2187,105.8042,"grab"],
  CGK:["Jakarta Soekarno–Hatta","CGK","Asia/Jakarta",-6.1256,106.6559,"grab"],
  DPS:["Bali Ngurah Rai","DPS","Asia/Makassar",-8.7482,115.1672,"grab"],
  SUB:["Surabaya","SUB","Asia/Jakarta",-7.3798,112.7868,"grab"],
  YIA:["Yogyakarta","YIA","Asia/Jakarta",-7.9007,110.0574,"grab"],
  SYD:["Sydney","SYD","Australia/Sydney",-33.9399,151.1753],
  MEL:["Melbourne","MEL","Australia/Melbourne",-37.6690,144.8410],
  AKL:["Auckland","AKL","Pacific/Auckland",-37.0082,174.7850],
  DXB:["Dubai","DXB","Asia/Dubai",25.2532,55.3657],
  DOH:["Doha","DOH","Asia/Qatar",25.2731,51.6081],
  LHR:["London Heathrow","LHR","Europe/London",51.4700,-0.4543],
  LGW:["London Gatwick","LGW","Europe/London",51.1537,-0.1821],
  CDG:["Paris Charles de Gaulle","CDG","Europe/Paris",49.0097,2.5479],
  AMS:["Amsterdam Schiphol","AMS","Europe/Amsterdam",52.3105,4.7683],
  FRA:["Frankfurt","FRA","Europe/Berlin",50.0379,8.5622],
  MUC:["Munich","MUC","Europe/Berlin",48.3537,11.7750],
  ZRH:["Zurich","ZRH","Europe/Zurich",47.4582,8.5555],
  FCO:["Rome Fiumicino","FCO","Europe/Rome",41.8003,12.2389],
  MAD:["Madrid","MAD","Europe/Madrid",40.4983,-3.5676],
  BCN:["Barcelona","BCN","Europe/Madrid",41.2974,2.0833],
  LIS:["Lisbon","LIS","Europe/Lisbon",38.7742,-9.1342],
  CPH:["Copenhagen","CPH","Europe/Copenhagen",55.6180,12.6508],
  IST:["Istanbul","IST","Europe/Istanbul",41.2753,28.7519],
  KEF:["Reykjavík Keflavík","KEF","Atlantic/Reykjavik",63.9850,-22.6056]
};
// IATA airline code → [name, ICAO, website]
const AIR = {
  AS:["Alaska Airlines","ASA","https://www.alaskaair.com/"], NH:["ANA","ANA","https://www.ana.co.jp/en/us/"], JL:["Japan Airlines","JAL","https://www.jal.co.jp/en/"],
  UA:["United","UAL","https://www.united.com/"], DL:["Delta","DAL","https://www.delta.com/"], AA:["American","AAL","https://www.aa.com/"],
  WN:["Southwest","SWA","https://www.southwest.com/"], B6:["JetBlue","JBU","https://www.jetblue.com/"], HA:["Hawaiian","HAL","https://www.hawaiianairlines.com/"],
  AC:["Air Canada","ACA","https://www.aircanada.com/"], WS:["WestJet","WJA","https://www.westjet.com/"], F9:["Frontier","FFT","https://www.flyfrontier.com/"], NK:["Spirit","NKS","https://www.spirit.com/"],
  GA:["Garuda Indonesia","GIA","https://www.garuda-indonesia.com/"], SQ:["Singapore Airlines","SIA","https://www.singaporeair.com/"], CX:["Cathay Pacific","CPA","https://www.cathaypacific.com/"],
  KE:["Korean Air","KAL","https://www.koreanair.com/"], OZ:["Asiana","AAR","https://flyasiana.com/"], BR:["EVA Air","EVA","https://www.evaair.com/"], CI:["China Airlines","CAL","https://www.china-airlines.com/"],
  ZG:["ZIPAIR","TZP","https://www.zipair.net/"], MH:["Malaysia Airlines","MAS","https://www.malaysiaairlines.com/"], TG:["Thai Airways","THA","https://www.thaiairways.com/"], PR:["Philippine Airlines","PAL","https://www.philippineairlines.com/"],
  QF:["Qantas","QFA","https://www.qantas.com/"], NZ:["Air New Zealand","ANZ","https://www.airnewzealand.com/"], BA:["British Airways","BAW","https://www.britishairways.com/"],
  LH:["Lufthansa","DLH","https://www.lufthansa.com/"], AF:["Air France","AFR","https://www.airfrance.com/"], KL:["KLM","KLM","https://www.klm.com/"], EK:["Emirates","UAE","https://www.emirates.com/"],
  QR:["Qatar Airways","QTR","https://www.qatarairways.com/"], TK:["Turkish Airlines","THY","https://www.turkishairlines.com/"], FI:["Icelandair","ICE","https://www.icelandair.com/"],
  AM:["Aeroméxico","AMX","https://aeromexico.com/"], Y4:["Volaris","VOI","https://www.volaris.com/"], QZ:["AirAsia Indonesia","AWQ","https://www.airasia.com/"], ID:["Batik Air","BTK","https://www.batikair.com/"]
};
const KIND = { eat:"Eat", do:"See & shop", stay:"Stay", other:"Other" };

/* ---------------- tiny helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const toMin = (t) => { if (!t) return 0; const [a, b] = t.split(":").map(Number); return a * 60 + (b || 0); };
const pad = (n) => String(n).padStart(2, "0");
const ap12 = (t) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return (h % 12 || 12) + ":" + pad(m) + " " + (h < 12 ? "AM" : "PM"); };
const apShort = (t) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return (h % 12 || 12) + (m ? ":" + pad(m) : "") + " " + (h < 12 ? "AM" : "PM"); };
const tcol = (t) => { const f = ap12(t).split(" "); return `${f[0]}<small>${f[1]}</small>`; };
const addDays = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const shift = (date, t, mins) => { const d = new Date(date + "T00:00:00Z"); d.setUTCMinutes(toMin(t) + mins); return { date: d.toISOString().slice(0, 10), t: d.toISOString().slice(11, 16) }; };
const dLong = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const dWk = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
const dMd = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
function range(a, b) { if (!a || !b) return ""; const A = new Date(a + "T12:00:00Z"), B = new Date(b + "T12:00:00Z");
  const sm = A.getUTCMonth() === B.getUTCMonth() && A.getUTCFullYear() === B.getUTCFullYear();
  return dMd(a) + " – " + (sm ? B.getUTCDate() : dMd(b)) + (A.getUTCFullYear() !== B.getUTCFullYear() ? ", " + B.getUTCFullYear() : ""); }
function nowIn(tz) { try { const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = (k) => p.find((x) => x.type === k).value; return { date: `${g("year")}-${g("month")}-${g("day")}`, min: +g("hour") * 60 + +g("minute") }; } catch { return null; } }
function tzOffset(tz, ms) { const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms));
  const g = (k) => +p.find((x) => x.type === k).value; return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"), g("second")) - ms; }
function zoned(date, t, tz) { const [y, mo, d] = date.split("-").map(Number); const [h, mi] = (t || "00:00").split(":").map(Number); const guess = Date.UTC(y, mo - 1, d, h, mi);
  try { let ms = guess - tzOffset(tz, guess); ms = guess - tzOffset(tz, ms); return new Date(ms); } catch { return new Date(guess); } }
const utcStamp = (dt) => dt.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
const gmaps = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const gll = (lat, lng, q) => "https://www.google.com/maps/search/?api=1&query=" + (q ? encodeURIComponent(q) : lat + "," + lng);
const uid = () => Math.random().toString(36).slice(2, 10);
const I = {
  share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5" fill="#fff"/></svg>',
  hand: '<svg viewBox="0 0 24 24"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.9-2.6L4.6 15a1.5 1.5 0 0 1 2.4-1.8L9 15"/></svg>',
  sync: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  g: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15h6"/></svg>'
};

/* ---------------- API ---------------- */
async function api(op, body) {
  const r = await fetch("/api/trip", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, ...body }) });
  let j = null; try { j = await r.json(); } catch {}
  if (!r.ok) { const e = new Error((j && j.error) || "http_" + r.status); e.code = (j && j.error) || "http"; throw e; }
  return j;
}

/* ---------------- state ---------------- */
let key = null, trip = null, events = [], role = null, loadErr = null;
let view = store.get("trips.view", "list"), day = null, sel = null, ideaKind = "all", ideaQ = "";
let sheet = null; // {type, ...}
let lastSig = "";

const canEdit = () => role === "edit";
const tz = () => (trip && trip.tz) || Intl.DateTimeFormat().resolvedOptions().timeZone;

function rememberTrip() {
  if (!trip) return;
  const mine = store.get("trips.mine", []).filter((m) => m.id !== trip.id);
  mine.unshift({ id: trip.id, key, role, name: trip.name, start: trip.start, end: trip.end, at: Date.now() });
  store.set("trips.mine", mine.slice(0, 30));
}

/* ---------------- flights ---------------- */
function apt(code) { const a = AP[(code || "").toUpperCase()]; if (!a) return { code, name: code, short: code, tz: tz(), lat: null, lng: null, ride: "uber", known: false };
  return { code, name: a[0], short: a[1], tz: a[2], lat: a[3], lng: a[4], ride: a[5] || "uber", known: true }; }
const CTRY = { "America/Los_Angeles":"US","America/Denver":"US","America/Phoenix":"US","America/Boise":"US","America/Chicago":"US","America/New_York":"US","America/Anchorage":"US","Pacific/Honolulu":"US","Asia/Jakarta":"ID","Asia/Makassar":"ID","Asia/Jayapura":"ID","America/Vancouver":"CA","America/Toronto":"CA","America/Edmonton":"CA","America/Mexico_City":"MX","America/Cancun":"MX","America/Mazatlan":"MX","Australia/Sydney":"AU","Australia/Melbourne":"AU","Australia/Perth":"AU","Australia/Adelaide":"AU" };
const country = (z) => CTRY[z] || z;
function flInfo(f) {
  const al = AIR[(f.no || "").slice(0, 2).toUpperCase()]; const num = (f.no || "").slice(2).trim();
  const from = apt(f.from), to = apt(f.to);
  const intl = f.intl != null ? f.intl : country(from.tz) !== country(to.tz);
  const lead = f.lead || (intl ? 180 : 120);
  const by = shift(f.depDate, f.dep, -lead), board = shift(f.depDate, f.dep, -40), gate = shift(f.depDate, f.dep, intl ? -30 : -30);
  const air = al ? { name: al[0], url: al[2], icao: al[1] } : { name: (f.no || "").slice(0, 2) + " airline", url: "https://www.google.com/search?q=" + encodeURIComponent((f.no || "") + " flight"), icao: (f.no || "").slice(0, 2) };
  let ride;
  if (from.ride === "grab") ride = { label: "Grab to " + from.short, url: "https://www.grab.com/" };
  else ride = { label: "Uber to " + from.short, url: "https://m.uber.com/ul/?action=setPickup&pickup=my_location" + (from.lat != null ? "&dropoff[latitude]=" + from.lat + "&dropoff[longitude]=" + from.lng : "") + "&dropoff[nickname]=" + encodeURIComponent(from.name + " Airport") + "&dropoff[formatted_address]=" + encodeURIComponent(from.name + " Airport (" + from.code + ")") };
  return { f, air, num, from, to, intl, lead, by, board, gate, ride, status: "https://www.flightaware.com/live/flight/" + air.icao + num };
}

/* ---------------- items ---------------- */
function items() {
  const out = [];
  (trip.flights || []).forEach((f) => {
    if (!f.depDate || !f.dep) return;
    const i = flInfo(f);
    const zf = i.from.tz !== tz() ? i.from.short : "", zt = i.to.tz !== tz() ? i.to.short : "";
    out.push({ k: "by", fid: f.id, date: i.by.date, t: i.by.t, zone: zf, title: "Be at " + i.from.short + " airport", note: `${i.lead / 60} hours before ${f.no} departs at ${ap12(f.dep)}.` + (f.note ? " " + f.note : ""), lat: i.from.lat, lng: i.from.lng, place: i.from.name + " Airport" });
    out.push({ k: "dep", fid: f.id, date: f.depDate, t: f.dep, zone: zf, title: `${f.no} ${i.from.short} → ${i.to.short}`, note: "", lat: i.from.lat, lng: i.from.lng, place: i.from.name + (f.term ? " · Terminal " + f.term.replace(/^T/i, "") : ""), meta: `Boarding about ${ap12(i.board.t)} · Gate closes ${ap12(i.gate.t)}` });
    if (f.arrDate && f.arr) out.push({ k: "arr", fid: f.id, date: f.arrDate, t: f.arr, zone: zt, title: "Land at " + i.to.short, note: "", lat: i.to.lat, lng: i.to.lng, place: i.to.name + " Airport" });
  });
  events.forEach((e) => out.push({ k: "ev", id: e.id, date: e.date, t: e.allDay ? "" : e.t, end: e.allDay ? "" : e.end, allDay: e.allDay || !e.t, title: e.title, place: e.place, note: e.note, lat: e.lat, lng: e.lng, ev: e }));
  out.sort((a, b) => a.date.localeCompare(b.date) || ((a.allDay ? -1 : toMin(a.t)) - (b.allDay ? -1 : toMin(b.t))) || (a.k === "by" ? -1 : 0));
  let n = 0; let cur = null;
  out.forEach((x) => { if (x.date !== cur) { cur = x.date; n = 0; } if (x.lat != null && x.lng != null) x.n = ++n; x.key = x.k === "ev" ? "e:" + x.id : x.k + ":" + x.fid; });
  return out;
}
function tripDays(list) {
  const set = new Set(); if (trip.start && trip.end && trip.end >= trip.start) { let d = trip.start; let g = 0; while (d <= trip.end && g++ < 120) { set.add(d); d = addDays(d, 1); } }
  list.forEach((x) => set.add(x.date)); return [...set].sort();
}
function nextUp(list) {
  const n = nowIn(tz()); if (!n) return null;
  if (trip.end && n.date > addDays(trip.end, 1)) return null;
  if (trip.start && n.date < addDays(trip.start, -2)) return null;
  return list.find((x) => !x.allDay && (x.date > n.date || (x.date === n.date && toMin(x.t) >= n.min - 10))) || null;
}

/* ---------------- calendar ---------------- */
function gcalFor(x) {
  const base = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(x.title);
  const det = encodeURIComponent([x.note, x.meta, "From the " + trip.name + " trip: " + location.origin + "/#/t/" + trip.viewKey].filter(Boolean).join("\n\n"));
  const loc = x.place ? "&location=" + encodeURIComponent(x.place) : "";
  if (x.k !== "ev") {
    const f = (trip.flights || []).find((y) => y.id === x.fid); const i = flInfo(f);
    let s, e;
    if (x.k === "dep") { s = zoned(f.depDate, f.dep, i.from.tz); e = f.arrDate && f.arr ? zoned(f.arrDate, f.arr, i.to.tz) : new Date(s.getTime() + 3600e3); }
    else if (x.k === "by") { s = zoned(i.by.date, i.by.t, i.from.tz); e = new Date(s.getTime() + 30 * 60e3); }
    else { s = zoned(f.arrDate, f.arr, i.to.tz); e = new Date(s.getTime() + 30 * 60e3); }
    return base + "&dates=" + utcStamp(s) + "/" + utcStamp(e) + loc + "&details=" + det;
  }
  const ymd = x.date.replace(/-/g, "");
  let dates;
  if (x.allDay || !x.t) dates = ymd + "/" + addDays(x.date, 1).replace(/-/g, "");
  else { const s = toMin(x.t); let dur = x.end ? (toMin(x.end) - s + 1440) % 1440 : 60; if (!dur) dur = 60;
    const e = shift(x.date, x.t, dur); dates = `${ymd}T${x.t.replace(":", "")}00/${e.date.replace(/-/g, "")}T${e.t.replace(":", "")}00`; }
  return base + "&dates=" + dates + "&ctz=" + encodeURIComponent(tz()) + loc + "&details=" + det;
}
const icsUrl = (k) => location.origin + "/api/ics?k=" + encodeURIComponent(k || trip.viewKey);

/* ---------------- render: home ---------------- */
function renderHome() {
  document.title = "Trips";
  const mine = store.get("trips.mine", []);
  $("#app").innerHTML = `
  <div class="top"><a class="brand" href="#/"><i></i>Trips</a></div>
  <section class="hero"><div class="cap">Plan together · no accounts</div><h1>Plan a trip</h1>
    <p class="sub">Make a trip, then share its link. Anyone with the edit link can add and change plans. No sign-ups, no passwords.</p></section>
  <section class="card">${newTripForm()}</section>
  ${mine.length ? `<section class="card"><h2>Your trips</h2><p class="sub" style="font-size:13px">Trips you've opened on this device.</p><ul class="mine">${mine.map((m) => `<li><a href="#/t/${esc(m.key)}"><span><b>${esc(m.name)}</b><br><span>${esc(range(m.start, m.end))}</span></span><span>${m.role === "edit" ? "Can edit" : "View only"} ›</span></a></li>`).join("")}</ul></section>` : ""}
  <p class="foot">Anyone with a trip's link can see it, so share links only with people you trust.</p>`;
  bindNewTrip($("#app"));
}
function newTripForm(t) {
  const today = new Date().toISOString().slice(0, 10);
  return `<form class="f" id="tripform" autocomplete="off">
    <label>Trip name<input type="text" name="name" required maxlength="80" placeholder="Summer in Lisbon" value="${esc(t ? t.name : "")}"></label>
    <label>Subtitle <span class="hint">optional, like who's going</span><input type="text" name="subtitle" maxlength="120" placeholder="Family of four" value="${esc(t ? t.subtitle : "")}"></label>
    <label>Where <span class="hint">sets the map and time zone</span><input type="search" name="where" placeholder="City or place" value="${esc(t && t.whereName || "")}"></label>
    <div class="sug" id="whereSug" hidden></div>
    <div class="row"><label>Starts<input type="date" name="start" required value="${esc(t ? t.start : today)}"></label><label>Ends<input type="date" name="end" required value="${esc(t ? t.end : addDays(today, 4))}"></label></div>
    <label>Time zone <span class="hint">times on this trip are in this zone</span><select name="tz">${tzOptions(t ? t.tz : Intl.DateTimeFormat().resolvedOptions().timeZone)}</select></label>
    <p class="err" id="tripErr" hidden></p>
    <div class="acts"><span></span><div class="r">${t ? `<button type="button" class="btn" data-close>Cancel</button>` : ""}<button class="btn pri" type="submit">${t ? "Save" : "Create trip"}</button></div></div>
  </form>`;
}
function tzOptions(cur) {
  let all = []; try { all = Intl.supportedValuesOf("timeZone"); } catch { all = ["America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York", "Pacific/Honolulu", "Europe/London", "Europe/Paris", "Asia/Tokyo", "Asia/Jakarta", "Asia/Singapore", "Australia/Sydney"]; }
  if (cur && !all.includes(cur)) all.unshift(cur);
  return all.map((z) => `<option value="${esc(z)}"${z === cur ? " selected" : ""}>${esc(z.replace(/_/g, " "))}</option>`).join("");
}
function guessTz(p, lat, lng) {
  const cc = (p.countrycode || "").toUpperCase();
  const one = { JP: "Asia/Tokyo", KR: "Asia/Seoul", TW: "Asia/Taipei", HK: "Asia/Hong_Kong", SG: "Asia/Singapore", TH: "Asia/Bangkok", VN: "Asia/Ho_Chi_Minh", PH: "Asia/Manila", MY: "Asia/Kuala_Lumpur", CN: "Asia/Shanghai", IN: "Asia/Kolkata", GB: "Europe/London", IE: "Europe/Dublin", FR: "Europe/Paris", DE: "Europe/Berlin", IT: "Europe/Rome", ES: "Europe/Madrid", PT: "Europe/Lisbon", NL: "Europe/Amsterdam", BE: "Europe/Brussels", CH: "Europe/Zurich", AT: "Europe/Vienna", DK: "Europe/Copenhagen", SE: "Europe/Stockholm", NO: "Europe/Oslo", FI: "Europe/Helsinki", GR: "Europe/Athens", TR: "Europe/Istanbul", IS: "Atlantic/Reykjavik", NZ: "Pacific/Auckland", AE: "Asia/Dubai", IL: "Asia/Jerusalem", EG: "Africa/Cairo", ZA: "Africa/Johannesburg", PE: "America/Lima", CO: "America/Bogota", CR: "America/Costa_Rica", CZ: "Europe/Prague", PL: "Europe/Warsaw", HU: "Europe/Budapest", HR: "Europe/Zagreb" };
  if (one[cc]) return one[cc];
  if (cc === "ID") return lng < 114.5 ? "Asia/Jakarta" : lng < 128 ? "Asia/Makassar" : "Asia/Jayapura";
  if (cc === "US") { const st = (p.state || "");
    if (st === "Hawaii") return "Pacific/Honolulu"; if (st === "Alaska") return "America/Anchorage"; if (st === "Arizona") return "America/Phoenix";
    return lng < -114.6 ? "America/Los_Angeles" : lng < -101.5 ? "America/Denver" : lng < -86.5 ? "America/Chicago" : "America/New_York"; }
  if (cc === "CA") return lng < -120 ? "America/Vancouver" : lng < -110 ? "America/Edmonton" : lng < -90 ? "America/Winnipeg" : lng < -64 ? "America/Toronto" : "America/Halifax";
  if (cc === "MX") return lng < -110 ? "America/Mazatlan" : lng > -88 ? "America/Cancun" : "America/Mexico_City";
  if (cc === "AU") return lng < 129 ? "Australia/Perth" : lng < 141 ? "Australia/Adelaide" : "Australia/Sydney";
  return null;
}
function bindNewTrip(root, existing) {
  const form = $("#tripform", root); let where = existing ? { lat: existing.lat, lng: existing.lng } : null; let timer = 0, seq = 0;
  const sug = $("#whereSug", root);
  form.where.addEventListener("input", () => { where = null; clearTimeout(timer); const q = form.where.value.trim(); if (q.length < 3) { sug.hidden = true; return; }
    timer = setTimeout(async () => { const my = ++seq; const res = await geocode(q); if (my !== seq) return;
      sug.hidden = false; sug.innerHTML = res.length ? res.slice(0, 5).map((r, i) => `<button type="button" data-i="${i}"><b>${esc(r.name)}</b><span>${esc(r.addr)}</span></button>`).join("") : `<div class="none">No matches. Try a city name.</div>`;
      sug.onclick = (e) => { const b = e.target.closest("button[data-i]"); if (!b) return; const r = res[+b.dataset.i]; where = r; form.where.value = r.name + (r.city && r.city !== r.name ? ", " + r.city : "");
        const z = guessTz(r.props, r.lat, r.lng); if (z) form.tz.value = z; sug.hidden = true; }; }, 450); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); const err = $("#tripErr", root); err.hidden = true;
    const d = { name: form.name.value.trim(), subtitle: form.subtitle.value.trim(), start: form.start.value, end: form.end.value, tz: form.tz.value };
    if (!d.name) return; if (d.end < d.start) { err.textContent = "The trip ends before it starts."; err.hidden = false; return; }
    if (where && where.lat != null) { d.lat = where.lat; d.lng = where.lng; }
    const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
    try {
      if (existing) { const r = await api("updateTrip", { key, patch: d }); trip = r.trip; closeSheet(); render(); toast("Trip updated"); }
      else { const r = await api("create", { trip: d }); trip = r.trip; role = "edit"; events = []; key = r.trip.editKey; location.hash = "#/t/" + key; setTimeout(() => openShare(true), 300); }
    } catch (x) { err.textContent = x.code === "read_only" ? "This is a view-only link." : "That didn't save. Check your connection and try again."; err.hidden = false; }
    btn.disabled = false;
  });
}

/* ---------------- geocoding (Photon / OpenStreetMap) ---------------- */
const geoCache = {};
async function geocode(q, near) {
  const k = q + "|" + (near ? near.join(",") : ""); if (geoCache[k]) return geoCache[k];
  let url = "https://photon.komoot.io/api/?limit=8&lang=en&q=" + encodeURIComponent(q);
  if (near && near[0] != null) url += "&lat=" + near[0] + "&lon=" + near[1] + "&zoom=11&location_bias_scale=0.4";
  try { const r = await fetch(url); const j = await r.json();
    const out = (j.features || []).map((f) => { const p = f.properties || {}; const [lng, lat] = f.geometry.coordinates;
      const street = [p.housenumber, p.street].filter(Boolean).join(" ");
      const city = p.city || p.town || p.village || p.district || p.county || "";
      const addr = [street !== p.name ? street : "", p.locality || p.district, city !== p.name ? city : "", p.state, p.country].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
      return { name: p.name || street || city, addr, city, lat: +lat.toFixed(6), lng: +lng.toFixed(6), props: p }; }).filter((r) => r.name);
    geoCache[k] = out; return out; } catch { return []; }
}

/* ---------------- render: trip ---------------- */
function render() {
  if (!key) return renderHome();
  if (loadErr) { $("#app").innerHTML = `<div class="top"><a class="brand" href="#/"><i></i>Trips</a></div><section class="card"><h2>${loadErr === "not_found" ? "Trip not found" : "Couldn't load this trip"}</h2><p class="sub">${loadErr === "not_found" ? "This link doesn't match a trip. Check that you copied the whole link." : "Check your connection, then try again."}</p><p><a class="btn" href="#/">Go to Trips</a> ${loadErr !== "not_found" ? `<button class="btn" type="button" id="retry">Try again</button>` : ""}</p></section>`;
    const r = $("#retry"); if (r) r.onclick = () => load(); return; }
  if (!trip) { $("#app").innerHTML = `<p class="loading">Loading trip…</p>`; return; }
  document.title = trip.name + " · Trips";
  const list = items(); const days = tripDays(list); const n = nowIn(tz());
  if (!day || !days.includes(day)) day = n && days.includes(n.date) ? n.date : (days.find((d) => list.some((x) => x.date === d)) || days[0]);
  const nx = nextUp(list);
  const flights = (trip.flights || []).slice().sort((a, b) => (a.depDate + a.dep).localeCompare(b.depDate + b.dep));
  const scrollY = window.scrollY;
  $("#app").innerHTML = `
  <div class="top"><a class="brand" href="#/"><i></i>Trips</a>
    <div class="topact">${canEdit() ? `<button class="btn sm" type="button" data-act="settings" aria-label="Trip settings">${I.gear}<span>Edit trip</span></button>` : `<span class="ro">View only</span>`}
      <button class="btn sm" type="button" data-act="cal" aria-label="Add to calendar">${I.cal}<span>Calendar</span></button>
      <button class="btn sm dark" type="button" data-act="share">${I.share}<span>Share</span></button></div></div>
  <header class="trip"><div><div class="cap">${esc([trip.subtitle, range(trip.start, trip.end)].filter(Boolean).join(" · "))}</div><h1>${esc(trip.name)}</h1></div>
    ${flights.length || canEdit() ? `<div class="flights" aria-label="Flights">${flights.map((f) => { const i = flInfo(f); return `<button class="fl" type="button" data-flight="${esc(f.id)}"><b>${esc(f.no)}</b><span>${esc(i.from.short)} → ${esc(i.to.short)} · ${dMd(f.depDate)}</span><span class="num">Departs ${apShort(f.dep)}</span><span class="by">Be there ${apShort(i.by.t)}</span></button>`; }).join("")}${canEdit() ? `<button class="fl add" type="button" data-act="addflight">+ Flight</button>` : ""}</div>` : ""}
  </header>
  ${nx ? `<button class="next" type="button" data-focus="${esc(nx.key)}"><span class="cap">Next up · ${nx.date === n.date ? "Today" : dLong(nx.date)}</span><span class="t">${tcol(nx.t)}</span><span class="w">${esc(nx.title)}<span>${esc(nx.place || nx.note || "")}</span></span><span aria-hidden="true">›</span></button>` : ""}
  <div class="bar"><div class="seg" role="group" aria-label="View"><button type="button" data-view="list" aria-pressed="${view === "list"}">List</button><button type="button" data-view="day" aria-pressed="${view === "day"}">By day</button></div>
    ${canEdit() ? `<button class="btn sm" type="button" data-add="${view === "day" ? day : ""}">${I.plus}<span>Add event</span></button>` : ""}</div>
  ${view === "day" ? `<nav class="days" aria-label="Days">${days.map((d) => `<button type="button" data-day="${d}" aria-current="${d === day}"><span class="d">${dWk(d)}${n && d === n.date ? " · Today" : ""}</span><span class="l">${dMd(d)}${list.some((x) => x.date === d) ? '<i class="dot"></i>' : ""}</span></button>`).join("")}</nav>` : ""}
  <section class="panel" id="itin">${view === "day" ? dayHTML(day, list.filter((x) => x.date === day), n) : listHTML(days, list, n)}</section>
  ${ideasHTML()}
  <section class="mapwrap"><div class="maphead"><h2>Map</h2><span class="cap" id="mapcap">${view === "day" ? dLong(day) : "Whole trip"}</span></div>
    <div class="map" id="map"><div id="lmap" style="position:absolute;inset:0"></div><div class="lockhint" aria-hidden="true">${I.hand}<span>Tap the map to explore</span></div><button class="btn sm dark mapdone" type="button" data-act="maplock">Done</button></div></section>
  ${trip.note ? `<p class="foot">${esc(trip.note)}</p>` : ""}
  <p class="foot">${canEdit() ? "Anyone with this page's link can add and change plans." : "You're viewing. Ask the organizer for the edit link to make changes."} Map data © OpenStreetMap contributors.</p>
  ${canEdit() ? `<button class="fab" type="button" data-add="${view === "day" ? day : ""}">${I.plus}Add</button>` : ""}`;
  window.scrollTo(0, scrollY);
  drawMap(list);
}
function listHTML(days, list, n) {
  // Runs of three or more empty days collapse into one line, so long stretches don't bury the plans.
  const out = []; let run = [];
  const flush = () => { if (run.length >= 3) out.push(`<div class="daygrp gap"><b>${dMd(run[0])} – ${dMd(run[run.length - 1])}</b><span>Nothing planned${canEdit() ? ` · <button class="lnk" type="button" data-add="${run[0]}">+ Add</button>` : ""}</span></div>`); else run.forEach((d) => out.push(dayHTML(d, [], n))); run = []; };
  days.forEach((d) => { const its = list.filter((x) => x.date === d); if (!its.length && !(n && n.date === d)) { run.push(d); return; } flush(); out.push(dayHTML(d, its, n)); });
  flush(); return out.join("");
}
function dayHTML(d, its, n) {
  const today = n && n.date === d;
  return `<div class="daygrp" data-date="${d}"><div class="dayh"><h3>${dLong(d)}${today ? '<span class="today">Today</span>' : ""}</h3>${canEdit() ? `<button class="lnk" type="button" data-add="${d}">+ Add</button>` : ""}</div>
   ${its.length ? `<ol class="items">${its.map(itemHTML).join("")}</ol>` : `<p class="empty">Nothing planned yet.</p>`}</div>`;
}
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const samePlace = (t, p) => { const a = norm(t), b = norm(p); return !!b && (a.includes(b) || b.includes(a.replace(/^(lunch|dinner|breakfast|check in|easy dinner) /, ""))); };
function itemHTML(x) {
  const flt = x.k !== "ev";
  const tm = x.allDay ? `<div class="tm ad">All day</div>` : `<div class="tm num">${tcol(x.t)}${x.zone ? `<span class="z">${esc(x.zone)} time</span>` : ""}</div>`;
  const endTxt = x.k === "ev" && x.end && !x.allDay ? `Until ${ap12(x.end)}` : "";
  let acts = "";
  if (flt) { const f = (trip.flights || []).find((y) => y.id === x.fid); const i = flInfo(f);
    acts = `${x.k === "by" ? `<a class="lnk dest" href="${esc(i.ride.url)}" target="_blank" rel="noopener">${esc(i.ride.label)} ↗</a>` : ""}${x.meta ? `<span>${esc(x.meta)}</span>` : ""}<button class="lnk" type="button" data-flight="${esc(x.fid)}">Flight details</button>`; }
  else acts = `${endTxt ? `<span>${endTxt}</span>` : ""}<a class="lnk" href="${esc(gcalFor(x))}" target="_blank" rel="noopener">Add to calendar</a>${x.place || x.lat != null ? `<a class="lnk" href="${esc(x.lat != null ? gll(x.lat, x.lng, x.place) : gmaps(x.place))}" target="_blank" rel="noopener">Google Maps ↗</a>` : ""}${canEdit() ? `<button class="lnk" type="button" data-edit="${esc(x.id)}">Edit</button>` : ""}`;
  return `<li class="it${flt ? " flt" : ""}${sel === x.key ? " sel" : ""}" data-key="${esc(x.key)}">${tm}<div><button class="main" type="button" data-focus="${esc(x.key)}"><div class="ti">${x.n ? `<span class="n">${x.n}</span>` : ""}<span>${esc(x.title)}</span></div>${x.place && !samePlace(x.title, x.place) ? `<div class="pl">${esc(x.place)}</div>` : ""}${x.note ? `<div class="nt">${esc(x.note)}</div>` : ""}</button><div class="mt">${acts}</div></div></li>`;
}
function ideasHTML() {
  const ideas = trip.ideas || []; if (!ideas.length) return "";
  const kinds = [...new Set(ideas.map((i) => i.kind || "other"))];
  const q = ideaQ.trim().toLowerCase();
  const shown = ideas.filter((i) => (ideaKind === "all" || (i.kind || "other") === ideaKind) && (!q || (i.title + " " + (i.note || "") + " " + (i.place || "")).toLowerCase().includes(q)));
  return `<section class="ideas" id="ideas"><div class="head"><h2>Ideas</h2><span class="cap">${ideas.length} places</span></div>
   <p class="sub" style="font-size:14px">Suggestions for this trip. ${canEdit() ? "Tap Add to plan to put one on a day." : ""}</p>
   <div class="chips">${[["all", "All"], ...kinds.map((k) => [k, KIND[k] || k])].map(([k, l]) => `<button class="chip" type="button" data-kind="${k}" aria-pressed="${ideaKind === k}">${esc(l)}</button>`).join("")}</div>
   <input class="search" type="search" id="ideaQ" placeholder="Search ideas, like tempura or stationery" value="${esc(ideaQ)}">
   <div id="ideaList">${shown.map((i) => `<div class="idea"><i class="k k-${esc(i.kind || "other")}"></i><div><b>${esc(i.title)}</b>${i.open ? ` <span class="cap" style="font-size:11px">${apShort(i.open)}–${apShort(i.close)}</span>` : ""}<p>${esc(i.note || "")}</p>
     <div class="mt">${canEdit() ? `<button class="lnk dest" type="button" data-idea="${esc(i.id)}">Add to plan</button>` : ""}${i.lat != null ? `<button class="lnk" type="button" data-focus="i:${esc(i.id)}">Show on map</button>` : ""}<a class="lnk" href="${esc(gmaps(i.place || i.title))}" target="_blank" rel="noopener">Google Maps ↗</a></div></div></div>`).join("") || `<p class="empty" style="padding:8px 0">No ideas match.</p>`}</div></section>`;
}

/* ---------------- map (Leaflet + CARTO / OpenStreetMap tiles) ---------------- */
let map = null, layer = null, mapOn = false, markers = {};
function dark() { return matchMedia("(prefers-color-scheme: dark)").matches; }
function drawMap(list) {
  const el = $("#lmap"); if (!el || !window.L) return;
  if (map) { map.remove(); map = null; }
  map = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false, dragging: false, touchZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false });
  L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/" + (dark() ? "dark_all" : "voyager") + "/{z}/{x}/{y}{r}.png", { maxZoom: 19, subdomains: "abcd", attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>' }).addTo(map);
  layer = L.layerGroup().addTo(map); markers = {};
  const shown = view === "day" ? list.filter((x) => x.date === day) : list;
  const pts = [];
  shown.forEach((x) => { if (x.lat == null || x.lng == null) return;
    const m = L.marker([x.lat, x.lng], { icon: L.divIcon({ className: "", html: `<div class="pin${x.k !== "ev" ? " flt" : ""}${sel === x.key ? " sel" : ""}"><span>${x.n || ""}</span></div>`, iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -26] }), keyboard: false })
      .bindPopup(`<b>${esc(x.title)}</b>${dLong(x.date)}${x.t && !x.allDay ? " · " + ap12(x.t) : ""}${x.place ? "<br>" + esc(x.place) : ""}<br><a href="${esc(gll(x.lat, x.lng, x.place))}" target="_blank" rel="noopener">Open in Google Maps ↗</a>`)
      .on("click", () => { sel = x.key; highlight(); });
    m.addTo(layer); markers[x.key] = m; pts.push([x.lat, x.lng]); });
  (trip.ideas || []).forEach((i) => { if (i.lat == null) return; const k = "i:" + i.id;
    const m = L.marker([i.lat, i.lng], { icon: L.divIcon({ className: "", html: `<div class="pin idea"></div>`, iconSize: [18, 18], iconAnchor: [9, 18], popupAnchor: [0, -16] }), keyboard: false, zIndexOffset: -500 })
      .bindPopup(`<b>${esc(i.title)}</b>${esc(KIND[i.kind] || "")}${i.note ? "<br>" + esc(i.note) : ""}${canEdit() ? `<br><button class="lnk dest" type="button" data-idea="${esc(i.id)}">Add to plan</button>` : ""}`);
    m.addTo(layer); markers[k] = m; });
  // Keep the far-flung flight pins (like the home airport) from zooming the map out to a continent.
  let fit = pts; if (pts.length > 2) { const c = trip.lat != null ? [trip.lat, trip.lng] : median(pts); const near = pts.filter((p) => dist(p, c) < 150); if (near.length >= 1) fit = near; }
  if (fit.length > 1) map.fitBounds(fit, { padding: [36, 36], maxZoom: 15 });
  else if (fit.length === 1) map.setView(fit[0], 14);
  else if (trip.lat != null) map.setView([trip.lat, trip.lng], 11);
  else map.setView([20, 0], 2);
  map.on("popupopen", (e) => { const el = e.popup.getElement(); el && el.querySelectorAll("button[data-idea]").forEach((b) => b.addEventListener("click", () => onClick({ target: b }))); });
  setMap(mapOn, true);
  el.parentElement.addEventListener("click", (e) => { if (!mapOn && !e.target.closest(".leaflet-control, .leaflet-marker-icon, .leaflet-popup")) setMap(true); }, { once: false });
}
const median = (pts) => { const s = (i) => pts.map((p) => p[i]).sort((a, b) => a - b)[Math.floor(pts.length / 2)]; return [s(0), s(1)]; };
function dist(a, b) { const R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function setMap(on, quiet) {
  mapOn = on; const box = $("#map"); if (!box || !map) return; box.classList.toggle("on", on);
  ["dragging", "touchZoom", "scrollWheelZoom", "doubleClickZoom", "boxZoom", "keyboard"].forEach((h) => map[h] && (on ? map[h].enable() : map[h].disable()));
  if (!quiet && on) toast("Map unlocked. Tap Done when you're finished.");
}
function focusKey(k) {
  sel = k; highlight();
  const m = markers[k]; if (!m || !map) { if (k.startsWith("i:") || !m) toast("No map pin for this yet"); return; }
  const box = $("#map"); const r = box.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight) box.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  map.flyTo(m.getLatLng(), Math.max(map.getZoom(), 15), { duration: 0.6 }); setTimeout(() => m.openPopup(), 650);
}
function highlight() {
  document.querySelectorAll(".it.sel").forEach((e) => e.classList.remove("sel"));
  const li = document.querySelector(`.it[data-key="${CSS.escape(sel || "")}"]`); if (li) li.classList.add("sel");
  Object.entries(markers).forEach(([k, m]) => { const p = m.getElement && m.getElement(); const d = p && p.querySelector(".pin"); if (d) d.classList.toggle("sel", k === sel); });
}

/* ---------------- sheets ---------------- */
function openSheet(title, body, cap) {
  const s = $("#sheet");
  s.innerHTML = `<div class="sheet-head"><div>${cap ? `<div class="cap">${esc(cap)}</div>` : ""}<h2 id="sheetTitle">${esc(title)}</h2></div><button class="x" type="button" data-close aria-label="Close">${I.x}</button></div><div class="sheet-body">${body}</div>`;
  s.hidden = false; $("#scrim").hidden = false; document.body.style.overflow = "hidden";
  setTimeout(() => { const f = s.querySelector("input:not([type=hidden]),textarea,select,.x"); if (f && matchMedia("(pointer:fine)").matches) f.focus(); else $(".x", s).focus(); }, 30);
  return s;
}
function closeSheet() { sheet = null; $("#sheet").hidden = true; $("#scrim").hidden = true; $("#sheet").innerHTML = ""; document.body.style.overflow = ""; if (miniMap) { miniMap.remove(); miniMap = null; } }

function openShare(fresh) {
  sheet = { type: "share" };
  const v = location.origin + "/#/t/" + trip.viewKey, e = trip.editKey ? location.origin + "/#/t/" + trip.editKey : null;
  const s = openSheet(fresh ? "Your trip is ready" : "Share this trip", `<div class="share">
    ${fresh ? `<p style="margin:0 0 6px;color:var(--ink);font-size:14px">Save the edit link somewhere safe. It's the only way back in to change this trip.</p>` : ""}
    ${e ? `<h3>Can edit</h3><p>For family and anyone planning with you. They can add, change and delete plans.</p><div class="linkbox"><code>${esc(e)}</code><button class="btn sm dark" type="button" data-copy="${esc(e)}">Copy</button></div>` : ""}
    <h3>View only</h3><p>For people who just need to see the plan.</p><div class="linkbox"><code>${esc(v)}</code><button class="btn sm" type="button" data-copy="${esc(v)}">Copy</button></div>
    ${navigator.share ? `<div class="factions"><button class="btn" type="button" data-nshare="${esc(e || v)}">Share edit link…</button>${e ? `<button class="btn" type="button" data-nshare="${esc(v)}">Share view link…</button>` : ""}</div>` : ""}
    <p class="fnote">No one needs an account. Anyone who has a link can use it, so share links only with people you trust.</p></div>`, trip.name);
  void s;
}
function openCal() {
  sheet = { type: "cal" };
  const list = items(); const sub = icsUrl(); const webcal = sub.replace(/^https?:/, "webcal:");
  let cur = "";
  const rows = list.map((x) => { const h = x.date !== cur ? `<li class="dh">${dLong(x.date)}</li>` : ""; cur = x.date;
    return h + `<li><div><b>${esc(x.title)}</b><span>${x.allDay ? "All day" : ap12(x.t) + (x.zone ? " " + x.zone + " time" : "")}${x.place ? " · " + esc(x.place) : ""}</span></div><a class="btn sm" href="${esc(gcalFor(x))}" target="_blank" rel="noopener">Add</a></li>`; }).join("");
  openSheet("Add to your calendar", `
   <div class="bigopts">
    <a class="bigopt" href="${esc("https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(webcal))}" target="_blank" rel="noopener">${I.sync}<div><b>Subscribe in Google Calendar</b><span>Adds the whole trip and stays up to date as plans change.</span></div></a>
    <a class="bigopt" href="${esc(webcal)}">${I.sync}<div><b>Subscribe on iPhone or Mac</b><span>Opens Apple Calendar. Updates on its own, with reminders.</span></div></a>
    <a class="bigopt" href="${esc(sub + "&dl=1")}" download="${esc(trip.name)}.ics">${I.dl}<div><b>Download all events</b><span>A one-time copy for Outlook or any calendar app.</span></div></a>
   </div>
   <p class="fnote">Subscribed calendars refresh every few hours. Google can take up to a day.</p>
   <h3 style="margin:18px 0 0;font-size:15px">Or add one at a time</h3>
   <ul class="callist">${rows || '<li><span>No events yet.</span></li>'}</ul>`, trip.name);
}
function openFlight(fid) {
  const f = (trip.flights || []).find((y) => y.id === fid); if (!f) return; sheet = { type: "flight", fid };
  const i = flInfo(f); const same = f.arrDate === f.depDate;
  const rows = [["Be at the airport", i.by, `${i.lead / 60} hours before departure${i.intl ? " (international)" : ""}`], ["Boarding starts", i.board, "About 40 minutes before. Your boarding pass has the exact time."], ["Gate closes", i.gate, i.air.name + " needs you at the gate by now."], ["Departs", { date: f.depDate, t: f.dep }, i.from.name + (f.term ? " · Terminal " + f.term.replace(/^T/i, "") : "")]];
  if (f.arrDate && f.arr) rows.push(["Arrives", { date: f.arrDate, t: f.arr }, i.to.name + (same ? "" : " · " + dLong(f.arrDate))]);
  openSheet(`${i.from.short} → ${i.to.short}`, `${f.status && !/^(scheduled|on time)$/i.test(f.status) ? `<p class="alert">${esc(f.status)}</p>` : ""}
   <div class="ftimes">${rows.map(([l, v, s2], k) => `<div class="frow${k === 0 ? " key" : ""}"><div class="ft num">${ap12(v.t)}${v.date !== f.depDate && k < 3 ? `<small>${dLong(v.date)}</small>` : ""}</div><div><div class="l1">${l}</div><div class="l2">${esc(s2)}</div></div></div>`).join("")}</div>
   ${f.note ? `<p class="fnote" style="color:var(--ink);font-size:14px">${esc(f.note)}</p>` : ""}
   <div class="factions"><a class="btn pri" href="${esc(i.ride.url)}" target="_blank" rel="noopener">${esc(i.ride.label)} ↗</a><a class="btn" href="${esc(i.air.url)}" target="_blank" rel="noopener">${esc(i.air.name)} ↗</a><a class="btn" href="${esc(i.status)}" target="_blank" rel="noopener">Live status ↗</a>${canEdit() ? `<button class="btn" type="button" data-editflight="${esc(f.id)}">Edit flight</button>` : ""}</div>
   <p class="fnote">${f.checkedAt ? "Times checked " + new Date(f.checkedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + ". " : ""}Times are local to each airport. ${i.from.ride === "grab" ? "Uber doesn't run here, so this opens Grab. " : "Uber opens with pickup at your current location. "}Confirm times in the airline app.</p>`, `${f.no} · ${dLong(f.depDate)}`);
}
function openFlightForm(fid) {
  const f = fid ? (trip.flights || []).find((y) => y.id === fid) : { no: "", from: "", to: "", depDate: trip.start || "", dep: "", arrDate: "", arr: "", term: "", note: "" };
  sheet = { type: "flightform", fid };
  const s = openSheet(fid ? "Edit flight" : "Add a flight", `<form class="f" id="flform" autocomplete="off">
   <div class="row3"><label>Flight number<input type="text" name="no" required maxlength="12" placeholder="AS530" value="${esc(f.no)}" style="text-transform:uppercase"></label>
    <label>From<input type="text" name="from" required maxlength="4" placeholder="SEA" value="${esc(f.from)}" style="text-transform:uppercase"></label>
    <label>To<input type="text" name="to" required maxlength="4" placeholder="LAX" value="${esc(f.to)}" style="text-transform:uppercase"></label></div>
   <p class="hint" style="margin:-6px 0 0;font-size:12px;color:var(--muted)">Use airport codes. Times are local to each airport.</p>
   <div class="row"><label>Departs<input type="date" name="depDate" required value="${esc(f.depDate)}"></label><label>&nbsp;<input type="time" name="dep" required value="${esc(f.dep)}"></label></div>
   <div class="row"><label>Arrives<input type="date" name="arrDate" value="${esc(f.arrDate)}"></label><label>&nbsp;<input type="time" name="arr" value="${esc(f.arr)}"></label></div>
   <div class="row"><label>Terminal <span class="hint">optional</span><input type="text" name="term" maxlength="10" value="${esc(f.term || "")}"></label>
    <label>Be at the airport<select name="lead">${[[0, "Automatic"], [90, "1.5 hours before"], [120, "2 hours before"], [150, "2.5 hours before"], [180, "3 hours before"]].map(([v, l]) => `<option value="${v}"${(f.lead || 0) === v ? " selected" : ""}>${l}</option>`).join("")}</select></label></div>
   <label>Note <span class="hint">optional</span><input type="text" name="note" maxlength="300" value="${esc(f.note || "")}"></label>
   <p class="err" id="flErr" hidden></p>
   <div class="acts">${fid ? `<button class="btn danger" type="button" data-delflight="${esc(fid)}">Delete</button>` : "<span></span>"}<div class="r"><button class="btn" type="button" data-close>Cancel</button><button class="btn pri" type="submit">Save</button></div></div></form>`);
  const form = $("#flform", s);
  form.depDate.addEventListener("change", () => { if (!form.arrDate.value) form.arrDate.value = form.depDate.value; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); const g = (n) => form[n].value.trim();
    const nf = { id: fid || "f" + uid(), no: g("no").toUpperCase().replace(/\s+/g, ""), from: g("from").toUpperCase(), to: g("to").toUpperCase(), depDate: g("depDate"), dep: g("dep"), arrDate: g("arrDate") || g("depDate"), arr: g("arr"), term: g("term"), note: g("note") };
    const ld = +form.lead.value; if (ld) nf.lead = ld;
    if (fid) { const old = trip.flights.find((y) => y.id === fid); if (old.depDate === nf.depDate && old.dep === nf.dep) { if (old.status) nf.status = old.status; if (old.checkedAt) nf.checkedAt = old.checkedAt; } if (old.intl != null) nf.intl = old.intl; }
    const err = $("#flErr", s);
    if (!/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(nf.no)) { err.textContent = "Flight numbers look like AS530 or NH117."; err.hidden = false; return; }
    if (!AP[nf.from] || !AP[nf.to]) { const unk = [nf.from, nf.to].filter((c) => !AP[c]).join(" and "); if (!confirm(`${unk} isn't an airport this app knows, so its time zone and map pin will be missing. Save anyway?`)) return; }
    const flights = (trip.flights || []).filter((y) => y.id !== nf.id).concat(nf);
    await saveTrip({ flights }, "Flight saved");
  });
}
async function saveTrip(patch, msg) {
  try { const r = await api("updateTrip", { key, patch }); trip = r.trip; closeSheet(); render(); toast(msg); }
  catch (x) { toast(x.code === "read_only" ? "This is a view-only link" : "That didn't save. Try again."); }
}

/* event editor */
let miniMap = null;
function openEditor(init) {
  const e = Object.assign({ id: null, date: day || trip.start, t: "", end: "", allDay: false, title: "", place: "", note: "", lat: null, lng: null }, init || {});
  sheet = { type: "event", e, cand: null, res: null };
  const days = tripDays(items());
  const s = openSheet(e.id ? "Edit event" : "Add an event", `<form class="f" id="evform" autocomplete="off">
    <label>What<input type="text" name="title" required maxlength="120" placeholder="Dinner at Grandma's" value="${esc(e.title)}"></label>
    <div class="row"><label>Day<select name="date">${[...new Set(days.concat(e.date ? [e.date] : []))].sort().map((d) => `<option value="${d}"${d === e.date ? " selected" : ""}>${dLong(d)}</option>`).join("")}<option value="other">Other date…</option></select></label>
      <label class="check" style="align-self:end;padding-bottom:10px"><input type="checkbox" name="allDay"${e.allDay ? " checked" : ""}> All day</label></div>
    <input type="date" name="otherDate" hidden value="${esc(e.date)}">
    <div class="row" id="times"${e.allDay ? " hidden" : ""}><label>Starts<input type="time" name="t" value="${esc(e.t)}"></label><label>Ends <span class="hint">optional</span><input type="time" name="end" value="${esc(e.end)}"></label></div>
    <p class="hint" id="endHint" style="margin:-6px 0 0;font-size:12px;color:var(--muted)"></p>
    <label>Where <span class="hint">type a place name; pick a match to pin it</span><input type="search" name="place" maxlength="200" placeholder="Restaurant, address or landmark" value="${esc(e.place)}"></label>
    <div id="pinbox"></div>
    <label>Notes <span class="hint">optional</span><textarea name="note" maxlength="1000" placeholder="Reservation for 4, bring passports…">${esc(e.note)}</textarea></label>
    <p class="err" id="evErr" hidden></p>
    <div class="acts">${e.id ? `<button class="btn danger" type="button" data-delete="${esc(e.id)}">Delete</button>` : "<span></span>"}<div class="r"><button class="btn" type="button" data-close>Cancel</button><button class="btn pri" type="submit">Save</button></div></div>
  </form>`, trip.name);
  const form = $("#evform", s);
  const updEnd = () => { const h = $("#endHint", s); if (form.allDay.checked || !form.t.value || !form.end.value) { h.textContent = ""; return; } const a = toMin(form.t.value), b = toMin(form.end.value); const d = (b - a + 1440) % 1440; h.textContent = d === 0 ? "Ends when it starts." : (b < a ? "Ends the next day · " : "") + (Math.floor(d / 60) ? Math.floor(d / 60) + " hr " : "") + (d % 60 ? (d % 60) + " min" : ""); };
  form.allDay.addEventListener("change", () => { $("#times", s).hidden = form.allDay.checked; updEnd(); });
  form.date.addEventListener("change", () => { form.otherDate.hidden = form.date.value !== "other"; if (form.date.value === "other") form.otherDate.focus(); });
  form.t.addEventListener("change", () => { if (form.t.value && !form.end.value) { /* leave end empty */ } updEnd(); });
  form.end.addEventListener("change", updEnd); updEnd();
  let timer = 0, seq = 0;
  const near = () => { const it = items().filter((x) => x.lat != null && x.date === (form.date.value === "other" ? form.otherDate.value : form.date.value) && x.k === "ev"); if (it.length) return [it[0].lat, it[0].lng]; if (trip.lat != null) return [trip.lat, trip.lng]; const any = items().find((x) => x.lat != null && x.k === "ev"); return any ? [any.lat, any.lng] : null; };
  const lookup = async () => { const q = form.place.value.trim(); if (q.length < 3 || sheet.e.lat != null) { sheet.res = null; paintPin(); return; } const my = ++seq; sheet.res = "loading"; paintPin(); const r = await geocode(q, near()); if (my !== seq || !sheet) return; sheet.res = r; paintPin(); };
  form.place.addEventListener("input", () => { if (sheet.e.lat != null) { sheet.e.lat = null; sheet.e.lng = null; } clearTimeout(timer); timer = setTimeout(lookup, 600); paintPin(); });
  form.title.addEventListener("blur", () => { if (!form.place.value.trim() && form.title.value.trim().length > 3 && sheet.e.lat == null) { form.place.value = ""; } });
  paintPin();
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault(); const err = $("#evErr", s); err.hidden = true;
    const date = form.date.value === "other" ? form.otherDate.value : form.date.value;
    if (!date) { err.textContent = "Pick a date."; err.hidden = false; return; }
    const out = { title: form.title.value.trim(), date, allDay: form.allDay.checked, t: form.allDay.checked ? "" : form.t.value, end: form.allDay.checked ? "" : form.end.value, place: form.place.value.trim(), note: form.note.value.trim(), lat: sheet.e.lat, lng: sheet.e.lng };
    if (!out.title) return; if (!out.allDay && !out.t) out.allDay = true;
    if (e.id) out.id = e.id;
    const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
    try { const r = await api("saveEvent", { key, event: out }); const i = events.findIndex((x) => x.id === r.event.id); if (i >= 0) events[i] = r.event; else events.push(r.event);
      day = r.event.date; sel = "e:" + r.event.id; closeSheet(); render(); toast(e.id ? "Saved" : "Added to " + dLong(r.event.date)); }
    catch (x) { btn.disabled = false; err.textContent = x.code === "read_only" ? "This is a view-only link. Ask for the edit link." : "That didn't save. Check your connection and try again."; err.hidden = false; }
  });
}
function paintPin() {
  const box = $("#pinbox"); if (!box || !sheet || sheet.type !== "event") return;
  const e = sheet.e;
  if (miniMap) { miniMap.remove(); miniMap = null; }
  if (e.lat != null) {
    box.innerHTML = `<div class="pinned">${I.pin}<div class="grow"><b>Pinned on the map</b><small>${esc(e.pinName || $("#evform").place.value || "")}</small></div><button class="lnk" type="button" data-unpin>Change</button></div><div class="minimap" id="mini" style="margin-top:8px"></div>`;
    setTimeout(() => { const el = $("#mini"); if (!el || !window.L) return; miniMap = L.map(el, { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, touchZoom: false, doubleClickZoom: false, keyboard: false }).setView([e.lat, e.lng], 15);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/" + (dark() ? "dark_all" : "voyager") + "/{z}/{x}/{y}{r}.png", { subdomains: "abcd" }).addTo(miniMap);
      L.marker([e.lat, e.lng], { icon: L.divIcon({ className: "", html: `<div class="pin sel"><span></span></div>`, iconSize: [28, 28], iconAnchor: [14, 28] }) }).addTo(miniMap); }, 0);
    return;
  }
  const r = sheet.res;
  if (r === "loading") { box.innerHTML = `<div class="sug"><div class="none">Looking for matches…</div></div>`; return; }
  if (!r) { box.innerHTML = ""; return; }
  box.innerHTML = `<div class="sug">${r.length ? r.slice(0, 5).map((x, i) => `<button type="button" data-pick="${i}"><b>${esc(x.name)}</b><span>${esc(x.addr)}</span></button>`).join("") + `<button type="button" data-nopin><span>None of these. Save without a map pin.</span></button>` : `<div class="none">No map match. It will save without a pin. Try adding the city or street.</div>`}</div>`;
}

/* ---------------- events ---------------- */
document.addEventListener("click", (ev) => onClick(ev));
async function onClick(ev) {
  const t = ev.target.closest("button, a"); if (!t) return;
  const d = t.dataset;
  if (d.close !== undefined && t.closest("#sheet")) { closeSheet(); return; }
  if (d.copy) { try { await navigator.clipboard.writeText(d.copy); toast("Link copied"); } catch { prompt("Copy this link:", d.copy); } return; }
  if (d.nshare) { try { await navigator.share({ title: trip.name, url: d.nshare }); } catch {} return; }
  if (d.view) { view = d.view; store.set("trips.view", view); render(); return; }
  if (d.day) { day = d.day; render(); return; }
  if (d.kind) { ideaKind = d.kind; rerenderIdeas(); return; }
  if (d.focus) { focusKey(d.focus); return; }
  if (d.add !== undefined) { openEditor(d.add ? { date: d.add } : { date: view === "day" ? day : defaultAddDate() }); return; }
  if (d.edit) { const e = events.find((x) => x.id === d.edit); if (e) openEditor(Object.assign({}, e, { allDay: e.allDay || !e.t })); return; }
  if (d.idea) { const i = (trip.ideas || []).find((x) => x.id === d.idea); if (i) { if (map) map.closePopup(); openEditor({ title: i.title, place: i.place || i.title, note: i.note || "", lat: i.lat, lng: i.lng, pinName: i.title, date: view === "day" ? day : defaultAddDate(), t: i.open && toMin(i.open) > 600 ? i.open : "" }); } return; }
  if (d.flight) { openFlight(d.flight); return; }
  if (d.editflight) { openFlightForm(d.editflight); return; }
  if (d.delflight) { if (!confirm("Delete this flight?")) return; await saveTrip({ flights: (trip.flights || []).filter((y) => y.id !== d.delflight) }, "Flight deleted"); return; }
  if (d.delete) { if (!confirm("Delete this event for everyone?")) return;
    try { await api("deleteEvent", { key, id: d.delete }); events = events.filter((x) => x.id !== d.delete); closeSheet(); render(); toast("Deleted"); } catch { toast("That didn't delete. Try again."); } return; }
  if (d.pick !== undefined && sheet && sheet.type === "event") { const r = sheet.res[+d.pick]; sheet.e.lat = r.lat; sheet.e.lng = r.lng; sheet.e.pinName = r.name + (r.addr ? ", " + r.addr : ""); const f = $("#evform"); f.place.value = r.name + (r.city && r.city !== r.name ? ", " + r.city : ""); sheet.res = null; paintPin(); return; }
  if (d.nopin !== undefined && sheet) { sheet.res = null; paintPin(); return; }
  if (d.unpin !== undefined && sheet) { sheet.e.lat = null; sheet.e.lng = null; sheet.res = null; const f = $("#evform"); f.place.focus(); f.place.select(); paintPin(); return; }
  const act = d.act;
  if (act === "share") openShare(false);
  else if (act === "cal") openCal();
  else if (act === "addflight") openFlightForm(null);
  else if (act === "maplock") setMap(false);
  else if (act === "settings") { sheet = { type: "settings" }; const s = openSheet("Edit trip", newTripForm(Object.assign({}, trip, { whereName: "" }))); bindNewTrip(s, trip); }
}
$("#scrim").addEventListener("click", closeSheet);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet) closeSheet(); else if (e.key === "Escape" && mapOn) setMap(false); });
document.addEventListener("input", (e) => { if (e.target.id === "ideaQ") { ideaQ = e.target.value; rerenderIdeas(true); } });
function rerenderIdeas(keepFocus) {
  const old = $("#ideas"); if (!old) return; const pos = keepFocus ? $("#ideaQ").selectionStart : null;
  const tmp = document.createElement("div"); tmp.innerHTML = ideasHTML(); old.replaceWith(tmp.firstElementChild);
  if (keepFocus) { const q = $("#ideaQ"); q.focus(); try { q.setSelectionRange(pos, pos); } catch {} }
}
function defaultAddDate() { const n = nowIn(tz()); const days = tripDays(items()); if (n && days.includes(n.date)) return n.date; return trip.start || days[0]; }

let toastT = 0;
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2400); }

/* ---------------- routing & sync ---------------- */
async function load(quiet) {
  if (!key) return;
  try { const r = await api("load", { key }); loadErr = null;
    const sig = JSON.stringify([r.trip, r.events]);
    if (sig === lastSig && trip) return; lastSig = sig;
    trip = r.trip; events = r.events; role = r.role; rememberTrip();
    if (quiet && sheet) return; // don't yank the page out from under an open editor
    render();
  } catch (x) { if (!quiet) { loadErr = x.code === "not_found" || x.code === "bad_request" ? "not_found" : "net"; render(); } }
}
function route() {
  const m = location.hash.match(/^#\/t\/([A-Za-z0-9]+)/);
  const k = m ? m[1] : null;
  if (k !== key) { key = k; trip = null; events = []; role = null; loadErr = null; lastSig = ""; day = null; sel = null; ideaKind = "all"; ideaQ = ""; closeSheet(); if (map) { map.remove(); map = null; } }
  render(); if (key) load();
}
addEventListener("hashchange", route);
setInterval(() => { if (key && document.visibilityState === "visible") load(true); }, 25000);
document.addEventListener("visibilitychange", () => { if (key && document.visibilityState === "visible") load(true); });
route();
})();
