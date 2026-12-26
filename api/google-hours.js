const HOLIDAY_OVERRIDES = {
  "2026-12-24": { label: "08:00–15:00", openNow: null },
  "2026-12-25": { label: "Zamknięte", openNow: false },
  "2026-12-26": { label: "15:00–19:00", openNow: null },
};

const DAYS_PL = [
  "niedziela",
  "poniedziałek",
  "wtorek",
  "środa",
  "czwartek",
  "piątek",
  "sobota",
];

function getWarsawDateInfo() {
  const now = new Date();
  const dateStr = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Warsaw",
  }).format(now);

  const weekdayShort = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Warsaw",
    weekday: "short",
  }).format(now);

  const map = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return { dateStr, dayIndex: map[weekdayShort] ?? now.getDay() };
}

function applyHolidayOverride(hours, openNow) {
  const { dateStr, dayIndex } = getWarsawDateInfo();
  const override = HOLIDAY_OVERRIDES[dateStr];

  if (!override) {
    return { hours, openNow, overrideApplied: false };
  }

  const dayName = DAYS_PL[dayIndex];
  const updatedHours = hours.map((line) =>
    line.toLowerCase().startsWith(dayName)
      ? `${dayName}: ${override.label}`
      : line,
  );

  const updatedOpenNow =
    typeof override.openNow === "boolean" ? override.openNow : openNow;

  return {
    hours: updatedHours,
    openNow: updatedOpenNow,
    overrideApplied: true,
  };
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const placeId = process.env.GOOGLE_PLACE_ID;
  const apiKey = process.env.GOOGLE_API_KEY;

  if (!placeId || !apiKey) {
    return res.status(500).json({
      error: "Brak konfiguracji",
      details: "GOOGLE_PLACE_ID lub GOOGLE_API_KEY nie są ustawione",
    });
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=current_opening_hours,opening_hours&language=pl&region=pl&key=${apiKey}`,
    );

    const data = await response.json();

    if (data.status !== "OK") {
      return res.status(500).json({ error: "Błąd Google API", details: data });
    }

    const hasCurrent = Boolean(data.result.current_opening_hours);
    const activeHours =
      data.result.current_opening_hours || data.result.opening_hours;
    const rawHours = activeHours?.weekday_text || [];
    const rawOpenNow = activeHours?.open_now ?? null;

    const { hours, openNow, overrideApplied } = applyHolidayOverride(
      rawHours,
      rawOpenNow,
    );

    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    res.status(200).json({
      openNow,
      hours,
      source: hasCurrent ? "current" : "fallback",
      overrideApplied,
    });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Błąd serwera", details: error.message });
  }
}
