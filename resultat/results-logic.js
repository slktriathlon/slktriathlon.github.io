// Pure logic for the public results page. Input is the results list from Code.gs:
// {date, distance, place, name, splits: [swim, t1, bike, t2, run], total, status, points}
const LEGS = [
  { name: 'Sim', split: 0, transition: 1 },
  { name: 'Cykel', split: 2, transition: 3 },
  { name: 'Löp', split: 4, transition: null },
];
const CUP_DISTANCES = ['Sprint', 'Supersprint']; // each has its own cup, other distances do not count
// The distances in a fixed order, unknown ones last.
const DISTANCE_ORDER = [...CUP_DISTANCES, 'Olympisk'];
const distanceRank = distance => (DISTANCE_ORDER.indexOf(distance) + 1) || DISTANCE_ORDER.length + 1;
const nameKey = name => name.toLowerCase(); // the spreadsheet does not distinguish case either
const yearOf = r => Number(r.date.slice(0, 4));
const unique = list => [...new Set(list)];

// "1:02:03" in seconds, null when missing or unreadable.
function seconds(text) {
  const m = /^(\d+):(\d{2}):(\d{2})$/.exec(text);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
}
const raceDates = results => unique(results.map(r => r.date)).sort().reverse();
const years = results => unique(results.map(yearOf)).sort((a, b) => b - a);
const distances = results => unique(results.map(r => r.distance));

// One entry per distance, finishers in order and then DNF.
function race(results, date) {
  const rows = results.filter(r => r.date === date);
  return distances(rows).map(distance => ({
    distance,
    rows: rows.filter(r => r.distance === distance).sort((a, b) => (a.place || Infinity) - (b.place || Infinity) || 0),
  }));
}
// The cup for one distance, ordered by points, wins, starts.
function standings(results, year, distance) {
  const people = new Map();
  results.filter(r => yearOf(r) === year && r.distance === distance).forEach(r => {
    const key = nameKey(r.name);
    if (!people.has(key)) people.set(key, { name: r.name, starts: 0, wins: 0, seconds: 0, thirds: 0, points: 0 });
    const p = people.get(key);
    p.starts++;
    p.points += r.points;
    if (r.status === 'Mål' && r.place <= 3 && r.place) p[['wins', 'seconds', 'thirds'][r.place - 1]]++;
  });
  return [...people.values()].sort((a, b) => b.points - a.points || b.wins - a.wins || b.starts - a.starts);
}
const cupYears = results => years(results.filter(r => CUP_DISTANCES.includes(r.distance)));
// Club champions per year, newest first, with the distances in a fixed order.
function championYears(champions) {
  return unique(champions.map(c => c.year)).sort((a, b) => b - a)
    .map(year => ({ year, rows: champions.filter(c => c.year === year).sort((a, b) => distanceRank(a.distance) - distanceRank(b.distance)) }));
}
// Distances with at least one finisher, for the records view.
const recordDistances = results => distances(results.filter(r => r.status === 'Mål' && seconds(r.total) != null))
  .sort((a, b) => distanceRank(a) - distanceRank(b));
// Best time per person among finishers. Of two equal times the older one counts.
function bestTimes(results, distance, timeOf, limit) {
  const best = new Map();
  results.filter(r => r.distance === distance && r.status === 'Mål' && seconds(timeOf(r)) != null)
    .sort((a, b) => seconds(timeOf(a)) - seconds(timeOf(b)) || a.date.localeCompare(b.date))
    .forEach(r => { if (!best.has(nameKey(r.name))) best.set(nameKey(r.name), { name: r.name, time: timeOf(r), date: r.date, row: r }); });
  return [...best.values()].slice(0, limit);
}
function records(results, distance) {
  return {
    total: bestTimes(results, distance, r => r.total, 10),
    legs: LEGS.map(leg => ({
      name: leg.name,
      best: bestTimes(results, distance, r => r.splits[leg.split], 3).map(b =>
        // Races timed without transitions include them in the leg.
        ({ ...b, withTransition: leg.transition != null && !b.row.splits[leg.transition] })),
    })),
  };
}

if (typeof module !== 'undefined') module.exports = { CUP_DISTANCES, seconds, raceDates, years, distances, race, standings, cupYears, championYears, recordDistances, records };
