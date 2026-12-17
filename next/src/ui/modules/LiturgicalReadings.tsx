import React, { useState, useEffect } from 'react';

interface LiturgicalDay {
  title: string;
  date: string;
  link: string;
  dailyIcon: string;
  feastDayTitle: string;
  fastDesignation: string;
  feastDayDescription: string;
  readings: {
    title: string;
    fullText: string;
  }[];
  prevDate: string | null;
  nextDate: string | null;
}

export default function LiturgicalReadings({ date }: { date: string }) {
  const [day, setDay] = useState<LiturgicalDay | null>(null);
  const [selectedReading, setSelectedReading] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    setSelectedReading(0);

    fetch(`/api/fetch-liturgical-days?date=${date}`)
      .then((r) => {
        if (!r.ok) throw new Error('No reading for this day');
        return r.json();
      })
      .then((data) => {
        if (!cancelled) setDay(data);
      })
      .catch(() => {
        if (!cancelled) {
          setDay(null);
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error || !day) {
    return (
      <p className="my-6 text-md text-slate-800 text-center">
        No reading is available for this day.
      </p>
    );
  }

  const reading = day.readings[selectedReading] || day.readings[0];

  return (
    <>
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center space-y-6 sm:space-y-0 sm:space-x-6">
        <div className="flex-1 sm:mb-0 flex flex-col space-y-2 items-center">
          <p className="text-sm text-red-900/80">-Readings-</p>
          <div className="space-y-4">
            {day.readings.map((r, idx) => (
              <div key={idx}>
                <a
                  href="#"
                  className={`block font-semibold hover:text-red-700/80 ${
                    selectedReading === idx ? 'text-red-900/80' : 'text-slate-800'
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedReading(idx);
                  }}
                >
                  {r.title}
                </a>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col space-y-2 items-center">
          <a
            className="text-sm text-red-900/80"
            rel="noopener noreferrer"
            target="_blank"
            href="https://www.antiochian.org/liturgicday"
          >
            -Liturgical Day-
          </a>
          <p className="my-6 text-md text-slate-800 text-center">{day.feastDayTitle}</p>
          <p className="my-6 text-sm text-slate-800 text-center">{day.feastDayDescription}</p>
        </div>
        <div className="flex-1 flex flex-col space-y-2 items-center">
          <p className="text-sm text-red-900/80">-Fast Information-</p>
          <p className="text-lg text-slate-800 text-center w-3/4">{day.fastDesignation}</p>
        </div>
      </div>

      {reading && (
        <div className="my-8">
          <div>
            <p className="leading-7 font-serif text-red-900/80">{reading.title}</p>
            <p className="prose max-w-none text-slate-800 text-md text-base font-serif">
              {reading.fullText}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
