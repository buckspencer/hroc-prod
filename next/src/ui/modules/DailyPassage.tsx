'use client';
import React, { useState, useEffect } from 'react';
import BibleSearch from './BibleSearch'; 
import Synaxarion from './Synaxarion';
import LiturgicalReadings from './LiturgicalReadings';
import PageBanner from '@/ui/PageBanner';


// Define the structure of a search result
interface SearchResult {
  id: string; // Assuming there's an ID for each search result
  reference: string; // Reference of the passage
  content?: string; // Optional HTML content of the passage
  text?: string; // Fallback if content is not present
}

export default function DailyPassage() {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]); // Specify the type for search results
  const [showBibleSearch, setShowBibleSearch] = useState(false);
  const [showSynaxarion, setShowSynaxarion] = useState(false);
  const [showLiturgicalReadings, setShowLiturgicalReadings] = useState(true);

  const localToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };

  const [date, setDate] = useState(localToday);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('date');
    if (fromUrl && /^\d{4}-\d{2}-\d{2}$/.test(fromUrl)) setDate(fromUrl);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (date === localToday()) url.searchParams.delete('date');
    else url.searchParams.set('date', date);
    window.history.replaceState({}, '', url.toString());
  }, [date]);

  const shiftDate = (days: number) => {
    const [year, month, day] = date.split('-').map(Number);
    const d = new Date(Date.UTC(year, month - 1, day + days));
    setDate(
      `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
        d.getUTCDate()
      ).padStart(2, '0')}`
    );
  };

  const prettyDate = (() => {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  })();

  const toggleBibleSearch = () => {
    setShowBibleSearch((prev) => !prev);
  };

  const toggleLiturgicalReadings = () => {
    setShowLiturgicalReadings((prev) => !prev);
  };

  const handleSearchSubmit = (results: SearchResult[]) => {
    setSearchResults(results);
  };


  return (
    <>
      <PageBanner title="Daily Reading" subtitle="Readings and saints for the day." />
      <div className="section mx-auto max-w-7xl w-full flex flex-col px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Clickable <p> tag to toggle BibleSearch */}
          <p 
            onClick={toggleBibleSearch} 
            className="my-6 text-2xl leading-8 text-slate-700 cursor-pointer"
          >
            - Gospel Search -
          </p>

          {/* Conditionally render the BibleSearch component */}
          {showBibleSearch && (
            <BibleSearch onSearchSubmit={handleSearchSubmit} />
          )}

          <h2 
            onClick={toggleLiturgicalReadings} 
            className="my-8 text-2xl leading-8 text-slate-700 cursor-pointer"
          >
            - Liturgical Reading -
            <sub className="block text-base text-gray-500 mt-1">{prettyDate}</sub>
          </h2>

          <div className="flex items-center justify-center gap-4 sm:gap-8 mb-8">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              className="px-3 py-2 text-sm font-semibold text-red-900/80 hover:text-red-700 rounded border border-red-900/20"
            >
              &larr; Previous Day
            </button>
            <button
              type="button"
              onClick={() => setDate(localToday())}
              className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-red-700"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              className="px-3 py-2 text-sm font-semibold text-red-900/80 hover:text-red-700 rounded border border-red-900/20"
            >
              Next Day &rarr;
            </button>
          </div>

          {showLiturgicalReadings && (
            <LiturgicalReadings date={date} />
          )}

          <p 
            onClick={() => setShowSynaxarion((prev) => !prev)} 
            className="my-8 text-2xl leading-8 text-slate-700 cursor-pointer"
          >
            - Synaxarion -
          </p>

          {/* Conditionally render the Synaxarion section */}
          {showSynaxarion && (
            <div className="my-8 text-center">
              <Synaxarion date={date} />
            </div>
          )}
        </div>
      </div>
      
      <div className="text-xs text-center font-serif text-red-900/40">
        Daily Reading by
        <a href={"https://www.antiochian.org/liturgicday"} target="_blank" rel="noreferrer" className="hover:underline">
          <span> Antiochian Archdiocese</span>
        </a>
        &nbsp; | &nbsp; 
        Today's Saints by
        <a href={"https://orthocal.info/"} target="_blank" rel="noreferrer" className="hover:underline">
          <span> Orthocal.info</span>
        </a>
        &nbsp; | &nbsp; 
        Search provided by
        <a href={"https://docs.api.bible/"} target="_blank" rel="noreferrer" className="hover:underline">
          <span> Bible API</span>
        </a>
      </div>
    </>
  );
}
