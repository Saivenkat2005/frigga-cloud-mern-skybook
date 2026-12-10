import { useMemo, useState } from "react";
import { ArrowDownUp, ArrowRight, CalendarDays, ChevronDown, Compass, MapPin, Search, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import http, { getErrorMessage } from "../api/http.js";
import FlightCard from "../components/FlightCard.jsx";

function dateOffset(days = 1) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function HomePage() {
  const [form, setForm] = useState({
    source: "",
    destination: "",
    departureDate: dateOffset(3),
    returnDate: "",
    passengers: 1,
    travelClass: "economy",
    tripType: "oneWay",
  });
  const [flights, setFlights] = useState([]);
  const [returnFlights, setReturnFlights] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("departure");
  const [airlineFilter, setAirlineFilter] = useState("all");

  const sortedFlights = useMemo(() => {
    const results = [...flights].filter((flight) => airlineFilter === "all" || flight.airline === airlineFilter);
    if (sortBy === "price") results.sort((a, b) => a.fares[form.travelClass] - b.fares[form.travelClass]);
    if (sortBy === "duration") results.sort((a, b) => a.duration - b.duration);
    return results;
  }, [flights, sortBy, airlineFilter, form.travelClass]);
  const airlines = useMemo(() => [...new Set(flights.map((flight) => flight.airline))], [flights]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function swapCities() {
    setForm((current) => ({ ...current, source: current.destination, destination: current.source }));
  }

  async function search(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSearched(false);
    try {
      const { data } = await http.get("/flights/search", {
        params: {
          source: form.source,
          destination: form.destination,
          departureDate: form.departureDate,
          returnDate: form.tripType === "roundTrip" ? form.returnDate : undefined,
          passengers: form.passengers,
          travelClass: form.travelClass,
        },
      });
      setFlights(data.flights);
      setReturnFlights(data.returnFlights || []);
      setSearched(true);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't search flights right now."));
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <section className="hero-section">
        <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
        <div className="hero-content">
          <div className="eyebrow eyebrow-light"><Sparkles size={14} /> A little more sky, a lot less stress</div>
          <h1>Find your next<br /><span>out-of-office.</span></h1>
          <p>Compare thoughtfully curated flights and save your seat in just a few clicks.</p>
          <div className="hero-trust">
            <span><ShieldCheck size={16} /> Secure booking</span><span><Compass size={16} /> Thoughtful fares</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbital orbital-one" /><div className="orbital orbital-two" />
          <div className="hero-plane"><svg viewBox="0 0 165 165" fill="none"><path d="M75 18c4-7 11-7 15 0l11 52 41 22c5 3 4 9-2 10l-38-4-10 45c-1 5-9 5-10 0L72 98l-39-5c-6-1-7-8-1-10l38-14 5-51Z" fill="currentColor"/><path d="m79 70 11 2 4 25-15-2V70Z" fill="#101b33"/></svg></div>
          <div className="flight-path"><span /><span /><span /></div>
          <div className="art-coordinate coordinate-one">SFO <i /> JFK</div>
          <div className="art-coordinate coordinate-two"><i /> 38° 46′ N</div>
        </div>
      </section>

      <section className="search-wrap" aria-label="Search for flights">
        <form className="search-panel" onSubmit={search}>
          <div className="search-topline">
            <div className="trip-switch" role="group" aria-label="Trip type">
              <button type="button" className={form.tripType === "oneWay" ? "trip-active" : ""} onClick={() => update("tripType", "oneWay")}>One way</button>
              <button type="button" className={form.tripType === "roundTrip" ? "trip-active" : ""} onClick={() => update("tripType", "roundTrip")}>Round trip</button>
            </div>
            <span className="search-note"><ShieldCheck size={14} /> Transparent fares, no surprises</span>
          </div>
          <div className={`search-fields ${form.tripType === "roundTrip" ? "search-fields-round" : ""}`}>
            <label className="search-field">
              <span><MapPin size={15} /> From</span>
              <input value={form.source} onChange={(event) => update("source", event.target.value)} placeholder="City or airport" autoComplete="off" />
            </label>
            <button type="button" className="swap-button" aria-label="Swap departure and destination" onClick={swapCities}><ArrowDownUp size={16} /></button>
            <label className="search-field">
              <span><MapPin size={15} /> To</span>
              <input value={form.destination} onChange={(event) => update("destination", event.target.value)} placeholder="City or airport" autoComplete="off" />
            </label>
            <label className="search-field date-field">
              <span><CalendarDays size={15} /> Departure</span>
              <input type="date" min={today} value={form.departureDate} onChange={(event) => update("departureDate", event.target.value)} required />
            </label>
            {form.tripType === "roundTrip" && (
              <label className="search-field date-field">
                <span><CalendarDays size={15} /> Return</span>
                <input type="date" min={form.departureDate || today} value={form.returnDate} onChange={(event) => update("returnDate", event.target.value)} required />
              </label>
            )}
            <label className="search-field compact-field">
              <span><UsersRound size={15} /> Travelers</span>
              <select value={form.passengers} onChange={(event) => update("passengers", Number(event.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => <option key={number} value={number}>{number} {number === 1 ? "traveler" : "travelers"}</option>)}
              </select>
            </label>
            <label className="search-field compact-field">
              <span><ChevronDown size={15} /> Cabin</span>
              <select value={form.travelClass} onChange={(event) => update("travelClass", event.target.value)}>
                <option value="economy">Economy</option><option value="business">Business</option><option value="first">First</option>
              </select>
            </label>
            <button className="button button-search" type="submit" disabled={loading}>
              <Search size={17} /> {loading ? "Searching..." : "Search flights"}
            </button>
          </div>
        </form>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-dot" /> THE SKYBOOK DIFFERENCE</div><h2>Travel, with a little more <em>intention.</em></h2></div>
          <p>Good journeys don't have to be complicated. Just the right flight, the right seat, and everything in its place.</p>
        </div>
        <div className="feature-grid">
          <article className="feature-card"><span className="feature-icon feature-icon-blue"><Search size={20} /></span><h3>Less searching, more going</h3><p>Compare sample fares and schedules at a glance. No mystery fees. No endless tabs.</p><span className="feature-number">01</span></article>
          <article className="feature-card"><span className="feature-icon feature-icon-green"><Compass size={20} /></span><h3>Your seat, your choice</h3><p>See the seat map, pick your spot, and make the trip feel like yours before you fly.</p><span className="feature-number">02</span></article>
          <article className="feature-card"><span className="feature-icon feature-icon-yellow"><ShieldCheck size={20} /></span><h3>All your plans, together</h3><p>Find your booking details and passenger information right where you left them.</p><span className="feature-number">03</span></article>
        </div>
      </section>

      {error && <div className="notice notice-error results-notice">{error}</div>}
      {searched && (
        <section className="results-section" id="search-results">
          <div className="results-heading">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> {form.tripType === "roundTrip" ? "OUTBOUND FLIGHTS" : "FLIGHT RESULTS"}</div><h2>{flights.length} flights to explore</h2><p>{form.source || "Any origin"} <ArrowRight size={13} /> {form.destination || "Any destination"} · {new Date(`${form.departureDate}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</p></div>
            <div className="result-filters">
              {airlines.length > 1 && <select value={airlineFilter} onChange={(event) => setAirlineFilter(event.target.value)} aria-label="Filter by airline"><option value="all">All airlines</option>{airlines.map((airline) => <option key={airline}>{airline}</option>)}</select>}
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort flights"><option value="departure">Sort: departure</option><option value="price">Sort: lowest fare</option><option value="duration">Sort: duration</option></select>
            </div>
          </div>
          {sortedFlights.length ? <div className="flight-list">{sortedFlights.map((flight) => <FlightCard key={flight._id} flight={flight} />)}</div> : <div className="empty-state"><span className="empty-icon"><Search size={22} /></span><h3>No matching flights this time</h3><p>Try changing a city, date, class, or traveler count.</p></div>}
          {form.tripType === "roundTrip" && (
            <div className="round-trip-note">
              <h3>Return flight options · {returnFlights.length} found</h3>
              <p>Return legs are listed separately and booked as their own reservation. No return flight is included in an outbound booking.</p>
              {returnFlights.length > 0 && <div className="flight-list">{returnFlights.map((flight) => <FlightCard key={flight._id} flight={flight} />)}</div>}
            </div>
          )}
        </section>
      )}
      <div className="demo-disclaimer"><ShieldCheck size={15} /><span><strong>Honest by design.</strong> SkyBook uses curated demonstration flight and fare data. It does not connect to live airline inventory or process payments.</span></div>
    </>
  );
}
