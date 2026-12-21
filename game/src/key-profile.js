// key-profile.js — the five teeth of the brass key and what locks do to them.
// A profile is five heights, each 1..4, so there are 4^5 = 1,024 possible key
// shapes. Opening a lock files one tooth down by one: the key that comes out
// is never the key that went in. The forecast for every lock is computed here
// so the panel can show the exact consequence before the player commits.

export function sameProfile(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function mismatchTeeth(profile, needs) {
  const out = [];
  for (let i = 0; i < profile.length; i++) {
    if (profile[i] !== needs[i]) out.push({ tooth: i, have: profile[i], want: needs[i] });
  }
  return out;
}

export function fileTooth(profile, tooth) {
  const next = profile.slice();
  if (next[tooth] > 1) next[tooth] -= 1;
  return next;
}

export function forecastLock(lock, profile, opened) {
  if (opened) return { state: "done", line: "Open. The cut it made is permanent." };
  const miss = mismatchTeeth(profile, lock.needs);
  if (lock.id === "safe") {
    return {
      state: "ready",
      line: `Code is your profile now: <b>${profile.join("·")}</b>. Opening files tooth ${lock.cutTooth + 1} down.`,
    };
  }
  if (miss.length === 0) {
    const cut = lock.cutTooth >= 0
      ? `It will file tooth ${lock.cutTooth + 1}: <b>${profile[lock.cutTooth]} → ${profile[lock.cutTooth] - 1}</b>.`
      : "It takes the key exactly as it is now.";
    return { state: "ready", line: `Your key fits this lock now. ${cut}` };
  }
  const detail = miss
    .map((m) => `tooth ${m.tooth + 1} is ${m.have}, wants ${m.want}`)
    .join("; ");
  return {
    state: "blocked",
    line: `Does not fit yet: <b>${detail}</b>. Forcing it jams the key, <b>+45 s</b> noise.`,
  };
}

export function gradeFor(secondsLeft, jams, hintsUsed) {
  const score = secondsLeft - jams * 45 - hintsUsed * 60;
  if (score >= 540) return "S";
  if (score >= 420) return "A";
  if (score >= 300) return "B";
  if (score >= 150) return "C";
  return "D";
}
