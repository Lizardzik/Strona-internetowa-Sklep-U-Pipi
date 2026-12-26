import React, { useEffect, useState } from "react";
import { Clock, ExternalLink } from "lucide-react";
import "../components/css/HoursSection.css";

const DAYS_PL = [
  "niedziela",
  "poniedziałek",
  "wtorek",
  "środa",
  "czwartek",
  "piątek",
  "sobota",
];

const GOOGLE_MAPS_URL = "https://g.page/r/CaLR9b1QR5NmEAE/";

const getCurrentDayName = () => DAYS_PL[new Date().getDay()];

const isClosedLabel = (value = "") => /zamknięte|nieczynne|closed/i.test(value);

const parseTimeToMinutes = (timeStr) => {
  const match = timeStr.trim().match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number.parseInt(match[1], 10) * 60 + Number.parseInt(match[2], 10);
};

const calculateOpenStatus = (allHours, apiOpenNow) => {
  if (apiOpenNow === false) return false;
  if (!Array.isArray(allHours) || allHours.length === 0) {
    return apiOpenNow === true ? true : null;
  }

  const currentDayName = getCurrentDayName();
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const todayHoursLine = allHours.find((line) =>
    line.toLowerCase().startsWith(currentDayName),
  );

  if (!todayHoursLine) {
    return apiOpenNow === true ? true : false;
  }

  const parts = todayHoursLine.split(":");
  if (parts.length < 2) return apiOpenNow === true ? true : false;

  const timeRange = parts.slice(1).join(":").trim();
  if (isClosedLabel(timeRange)) return false;

  const rangeLimits = timeRange.split(/[-–]/).map((t) => t.trim());
  if (rangeLimits.length === 2) {
    const openMinutes = parseTimeToMinutes(rangeLimits[0]);
    const closeMinutes = parseTimeToMinutes(rangeLimits[1]);

    if (openMinutes !== null && closeMinutes !== null) {
      if (closeMinutes <= openMinutes) {
        return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
      }
      return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
    }
  }

  return apiOpenNow === true ? true : false;
};

const HoursSection = () => {
  const [hours, setHours] = useState([]);
  const [apiOpenNow, setApiOpenNow] = useState(null);
  const [openStatus, setOpenStatus] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchGoogleHours = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/google-hours");

      if (!response.ok) {
        throw new Error(`Błąd sieci: ${response.status}`);
      }

      const data = await response.json();
      const fetchedHours = Array.isArray(data?.hours) ? data.hours : [];
      const fetchedOpenNow =
        typeof data?.openNow === "boolean" ? data.openNow : null;

      if (fetchedHours.length > 0) {
        setHours(fetchedHours);
        setApiOpenNow(fetchedOpenNow);
        setHasError(false);
        setOpenStatus(calculateOpenStatus(fetchedHours, fetchedOpenNow));
      } else {
        setHours([]);
        setApiOpenNow(null);
        setHasError(true);
      }
    } catch (error) {
      console.error("Błąd pobierania godzin:", error);
      setHours([]);
      setApiOpenNow(null);
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoogleHours();
  }, []);

  useEffect(() => {
    if (hours.length === 0 && apiOpenNow === null) return;

    const intervalId = setInterval(() => {
      setOpenStatus(calculateOpenStatus(hours, apiOpenNow));
    }, 60000);

    return () => clearInterval(intervalId);
  }, [hours, apiOpenNow]);

  const currentDay = getCurrentDayName();

  return (
    <section id="hours" className="hours-section common-section-padding">
      <div className="hours-container">
        <div className="hours-header">
          <h2 className="common-section-title">Kiedy jesteśmy otwarci?</h2>
          <p className="hours-subtitle">
            Zapraszamy codziennie przez cały tydzień
          </p>
        </div>

        <div className="hours-content">
          <div className="hours-card common-hover-transform">
            <div className="hours-card-header">
              <Clock className="hours-icon" />
              <h3 className="hours-card-title">Godziny Otwarcia</h3>
              {openStatus !== null && !hasError && !loading && (
                <div
                  className={`shop-status ${
                    openStatus ? "shop-open" : "shop-closed"
                  }`}
                >
                  {openStatus ? (
                    <>
                      <span className="status-dot status-open" />
                      OTWARTE
                    </>
                  ) : (
                    <>
                      <span className="status-dot status-closed" />
                      ZAMKNIĘTE
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="hours-list">
              {loading ? (
                <div
                  style={{
                    padding: "3rem",
                    textAlign: "center",
                    color: "rgba(43, 28, 26, 0.7)",
                  }}
                >
                  Sprawdzanie godzin otwarcia...
                </div>
              ) : hasError ? (
                <p
                  className="hours-error"
                  style={{ padding: "2rem", textAlign: "center" }}
                >
                  Ojej, mamy problem z pobraniem danych. <br />
                  <br />
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#d13b1f", textDecoration: "underline" }}
                  >
                    Zobacz godziny otwarcia na Google Maps
                    <ExternalLink
                      className="hours-link-icon"
                      style={{
                        width: "1rem",
                        height: "1rem",
                        marginLeft: "0.5rem",
                      }}
                    />
                  </a>
                </p>
              ) : (
                hours.map((line, index) => {
                  const parts = line.split(":");
                  if (parts.length < 2) return null;

                  const day = parts[0].trim();
                  const time = parts.slice(1).join(":").trim();

                  const isToday = day.toLowerCase() === currentDay;
                  const isDayClosed = isClosedLabel(time);

                  return (
                    <div
                      key={index}
                      className={`hours-item ${
                        isToday ? "hours-item-current" : ""
                      }`}
                    >
                      <span
                        className={`hours-day ${
                          isToday ? "hours-day-current" : ""
                        }`}
                      >
                        {day}
                      </span>
                      <span
                        className={`hours-time ${
                          isDayClosed ? "hours-closed" : ""
                        }`}
                      >
                        {isDayClosed ? "Zamknięte" : time}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HoursSection;
