// Anas Cutz: the next booked appointment, and which times are still free. Public slot data only, no customer names.
const DAY = 86400000, HOUR = 3600000, EVERY = 30, STALE = 2 * EVERY * 60000, ZONE = "Europe/Berlin";
const API = "https://grnpodeijxjksjqhpjcj.supabase.co/rest/v1/slots", PUBLIC_ID = "sb_publishable_87Zn_pf4rx-Riap80spacw_Xa4JFFyA"; // the public id that the website itself carries
const APP = "https://anascutz.github.io/anas-cutz/#admin";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ground = "#1E0C3E", ink = "#FFFFFF", gray = "#D9C2FF", muted = "#D9C2FFA6", gold = "#FFC93C";
const ROOT = { containerBackground: { linear: [ground, ground] }, tint: gold, color: ink, lineGap: 3, padding: 4, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o });

const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };

// The shop's clock, wherever the phone is. A slot is [minute of the day, 1 if booked].
const minuteOf = ms => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: ZONE, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(ms))) p[type] = +value; return p.hour * 60 + p.minute; };
const msOf = (day, min) => { const g = day * DAY + min * 60000; return g - ((dayOf(g, ZONE) * DAY + minuteOf(g) * 60000) - g); };
const two = n => String(n).padStart(2, "0"), hm = min => two(Math.floor(min / 60)) + ":" + two(min % 60), short = min => (min % 60 ? Math.floor(min / 60) + ":" + two(min % 60) : String(min / 60));
const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], MO = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const nameOf = day => { const p = partsOf(day); return WD[p.weekday] + " " + p.n + ". " + MO[p.month - 1]; };
const nearOf = (day, today) => (day === today ? "Heute" : day === today + 1 ? "Morgen" : nameOf(day));

// What is ahead at ctx.now: the days with their open times, and the next booked one.
const viewOf = ctx => {
  const today = dayOf(ctx.now, ZONE), min = minuteOf(ctx.now), days = [];
  for (const [day, slots] of ctx.state.days) {
    if (day < today) continue;
    const ahead = slots.filter(s => day > today || s[0] > min);
    if (ahead.length) days.push({ day, slots, free: ahead.filter(s => !s[1]).map(s => s[0]), next: ahead.find(s => s[1])?.[0] });
  }
  const hit = days.find(d => d.next !== undefined);
  return { today, min, days, hit, open: days.filter(d => d.free.length) };
};
// "10, 14, 16–18". Too long for the row: the count and the first time.
const freeLine = (free, max) => {
  const runs = [];
  for (const m of free) { const r = runs[runs.length - 1]; if (r && m - r[r.length - 1] === 60) r.push(m); else runs.push([m]); }
  const s = runs.flatMap(r => (r.length > 2 ? [short(r[0]) + "–" + short(r[r.length - 1])] : r.map(short))).join(", ");
  return s.length <= max ? s : free.length + " ab " + short(free[0]);
};
const refresh = side => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Aktualisieren", font: 17, color: gray, width: 32, height: 32, frameAlign: side }));

// One time, its label and its day. The two in medium and large look the same: only the color tells booked from free.
const block = (label, value, note, color, link = true) => {
  const top = [second(label, 15, { minScale: 0.8 }), t(value, 48, "bold", { color, fontWidth: "condensed", contentTransition: "numericText", accentable: true, minScale: 0.6 })], day = t(note, 17, "semibold", { minScale: 0.8 });
  const stack = kids => VStack({ align: "leading", spacing: 2, ...LEFT }, kids);
  return link ? Link(APP, stack([...top, day])) : stack([...top, Link(APP, HStack({ height: 32, ...LEFT }, day))]);
};
const booked = (ctx, v, link) => {
  const at = ctx.state.at, old = at && ctx.now - at > STALE;
  return block("Nächster Termin", !at ? "Lädt" : v.hit ? hm(v.hit.next) : "Keiner", old ? "Stand " + WD[partsOf(dayOf(at, ZONE)).weekday] + " " + hm(minuteOf(at)) : !at ? "Einen Moment" : v.hit ? nearOf(v.hit.day, v.today) : "Nichts gebucht", ink, link);
};
const open = (ctx, v) => block("Nächste freie Zeit", !ctx.state.at ? "Lädt" : v.open[0] ? hm(v.open[0].free[0]) : "Keine", !ctx.state.at ? "Einen Moment" : v.open[0] ? nearOf(v.open[0].day, v.today) : "Alles voll", gold);
const pair = (ctx, v) => HStack({ align: "top", spacing: 16, maxWidth: "infinity" }, booked(ctx, v), open(ctx, v));
const row = (v, d, height) => Link(APP, HStack({ height, spacing: 12, ...LEFT }, t(nearOf(d.day, v.today), 15, "semibold", LEFT), second(freeLine(d.free, 20), 15, { fixedSize: true })));
const none = ctx => VStack({ ...FULL, spacing: 8 }, Icon("calendar", { font: 28, style: "duotone", color: gray, fill: gold }), second(!ctx.state.at ? "Lädt" : ctx.state.days.length ? "Nichts mehr frei" : "Keine Zeiten offen", 15));
const dayList = (ctx, v, room, most) => { const n = Math.min(most, Math.max(4, v.open.length));
  return ZStack({ align: "topTrailing", ...FULL }, v.open.length ? List({ id: "days", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, t("Noch frei", 17, "semibold", { ...LEFT, minScale: 0.8 })),
    v.open.map(d => row(v, d, Math.min(56, Math.floor((room - 32) / n))))) : none(ctx), refresh("trailing")); };
const hoursChart = (ctx, height) => {
  const h = ctx.state.hours, keys = Object.keys(h).map(Number).sort((a, b) => a - b);
  if (!keys.length) return null;
  const data = []; for (let k = keys[0]; k <= keys[keys.length - 1]; k++) data.push({ x: String(k), y: h[k] ?? 0 });
  return VStack({ align: "leading", spacing: 8, height, ...LEFT }, t("Buchungen nach Uhrzeit", 17, "semibold"),
    Chart({ type: "bar", data, color: gold, yAxis: false, axisColor: gray, barWidth: 0.56, barRadius: 4, label: "Buchungen je Uhrzeit, letzte 4 Wochen und kommende Tage", ...FULL }));
};

widget = {
  layout: 2,
  initialState: { days: [], hours: {}, at: 0 }, refreshMinutes: EVERY,
  leftOut: { small: ["refresh"], medium: ["refresh"] },
  async load(ctx) {
    const from = new Date((dayOf(ctx.now, ZONE) - 28) * DAY).toISOString().slice(0, 10);
    const r = await fetch(API + "?select=day,time,booked&order=day,time&limit=600&day=gte." + from, { headers: { apikey: PUBLIC_ID } });
    if (!r.ok) throw new Error("HTTP " + r.status + " for slots: " + (await r.text()).slice(0, 200));
    const list = await r.json();
    if (!Array.isArray(list)) throw new Error("slots gave another shape");
    const today = dayOf(ctx.now, ZONE), days = new Map(), hours = {};
    for (const s of list) {
      const day = dayOf(s?.day, ZONE), m = /^(\d\d):(\d\d)/.exec(s?.time ?? "");
      if (isNaN(day) || !m) continue;
      if (s.booked) hours[+m[1]] = (hours[+m[1]] ?? 0) + 1;
      if (day >= today) days.set(day, [...(days.get(day) ?? []), [m[1] * 60 + +m[2], s.booked ? 1 : 0]]);
    }
    ctx.state.days = [...days].slice(0, 14); ctx.state.hours = hours; ctx.state.at = ctx.now;
  },
  timeline(ctx) {
    const today = dayOf(ctx.now, ZONE), starts = ctx.state.days.flatMap(([day, slots]) => slots.map(s => msOf(day, s[0]) + 1000)).filter(x => x > ctx.now).slice(0, 5);
    return [...new Set([...starts, msOf(today + 1, 0) + 1000, ctx.state.at + STALE + 1000])].filter(x => x > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  relevantNow(ctx) { const { hit } = viewOf(ctx); return !!hit && msOf(hit.day, hit.next) - ctx.now <= HOUR; },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const f = ctx.family, v = viewOf(ctx), W = ctx.width - 40, H = ctx.height - 40;
    if (f === "small") return VStack({ ...ROOT, align: "leading", frameAlign: "leading" }, booked(ctx, v, false));
    if (f === "medium") return HStack({ ...ROOT, frameAlign: "leading" }, pair(ctx, v));
    if (f === "extraWide") return HStack({ ...ROOT, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 24, width: (W - 32) / 2, maxHeight: "infinity" }, pair(ctx, v), hoursChart(ctx, H - 130)), dayList(ctx, v, H, 6));
    const chart = f === "extraLarge" ? hoursChart(ctx, 150) : null;
    return VStack({ ...ROOT, align: "leading", spacing: 16 }, pair(ctx, v), dayList(ctx, v, H - 120 - (chart ? 166 : 0), 5), chart);
  },
  lockScreen: {
    circular: ctx => { const { hit } = viewOf(ctx); return VStack({ spacing: 0 }, hit ? Text(WD[partsOf(hit.day).weekday], { font: 13 }) : Icon("calendar", { font: 17, label: "Termine" }), Text(hit ? hm(hit.next) : "frei", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const v = viewOf(ctx); return VStack({ align: "leading", spacing: 0, ...LEFT }, Text("Nächster Termin", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(v.hit ? nearOf(v.hit.day, v.today) + " " + hm(v.hit.next) : "Keiner gebucht", { font: 15, lineLimit: 1 }), v.open[0] ? Text("Frei: " + nearOf(v.open[0].day, v.today), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.8 }) : null); },
    inline: ctx => { const { hit } = viewOf(ctx); return Text(hit ? "Termin " + WD[partsOf(hit.day).weekday] + " " + hm(hit.next) : "Kein Termin", { lineLimit: 1 }); },
  },
  extraWide: ctx => widget.render(ctx),
};
