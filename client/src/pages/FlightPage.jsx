import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, Info, Plane, ShieldCheck, UsersRound } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import http, { getErrorMessage } from "../api/http.js";
import { useAuth } from "../context/AuthContext.jsx";

function formatTime(date) {
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(date));
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en", { weekday: "short", month: "long", day: "numeric", year: "numeric" }).format(new Date(date));
}

export default function FlightPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [flight, setFlight] = useState(null);
  const [seats, setSeats] = useState([]);
  const [seatClass, setSeatClass] = useState("");
  const [selected, setSelected] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [reservationToken, setReservationToken] = useState("");
  const [expiry, setExpiry] = useState(null);
  const [step, setStep] = useState("seats");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const reservationRef = useRef("");

  useEffect(() => {
    Promise.all([http.get(`/flights/${id}`), http.get(`/flights/${id}/seats`)])
      .then(([flightResponse, seatResponse]) => {
        const nextFlight = flightResponse.data.flight;
        setFlight(nextFlight);
        setSeats(seatResponse.data.seats);
        setSeatClass(nextFlight.travelClasses.includes("economy") ? "economy" : nextFlight.travelClasses[0]);
        if (location.state?.selectedSeats && location.state?.travelClass) {
          setSelected(location.state.selectedSeats);
          setSeatClass(location.state.travelClass);
          navigate(location.pathname, { replace: true, state: null });
        }
      })
      .catch((requestError) => setError(getErrorMessage(requestError, "Unable to load this flight.")))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    reservationRef.current = reservationToken;
  }, [reservationToken]);

  useEffect(() => () => {
    if (reservationRef.current) {
      http.delete(`/seats/reserve/${reservationRef.current}`).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!expiry) return undefined;
    const timer = window.setInterval(() => {
      if (Date.now() >= new Date(expiry).getTime()) {
        setReservationToken("");
        setExpiry(null);
        setStep("seats");
        setError("Your seat hold expired. Select your seats again to continue.");
        http.get(`/flights/${id}/seats`).then(({ data }) => setSeats(data.seats));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiry, id]);

  const visibleSeats = useMemo(() => seats.filter((seat) => seat.seatClass === seatClass), [seats, seatClass]);
  const groupedSeats = useMemo(() => {
    const rows = new Map();
    for (const seat of visibleSeats) {
      const row = seat.seatNumber.match(/^\d+/)?.[0] || "?";
      if (!rows.has(row)) rows.set(row, []);
      rows.get(row).push(seat);
    }
    return [...rows.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
  }, [visibleSeats]);
  const fare = Number(flight?.fares?.[seatClass] ?? 0);

  function toggleSeat(seat) {
    if (seat.status !== "available" && !selected.includes(seat.seatNumber)) return;
    setSelected((current) => {
      if (current.includes(seat.seatNumber)) return current.filter((value) => value !== seat.seatNumber);
      if (current.length >= 9) return current;
      return [...current, seat.seatNumber];
    });
  }

  async function continueToPassengers() {
    if (selected.length === 0) {
      setError("Choose at least one available seat to continue.");
      return;
    }
    if (!user) {
      navigate("/login", {
        state: {
          from: {
            pathname: `/flights/${id}`,
            state: { selectedSeats: selected, travelClass: seatClass },
          },
        },
      });
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const { data } = await http.post("/seats/reserve", {
        flightId: id,
        seatNumbers: selected,
        travelClass: seatClass,
      });
      setReservationToken(data.reservationToken);
      setExpiry(data.reservedUntil);
      setPassengers(selected.map((seatNumber) => ({ fullName: "", age: "", seatNumber })));
      setStep("passengers");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Some selected seats are no longer available."));
      const { data } = await http.get(`/flights/${id}/seats`);
      setSeats(data.seats);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitBooking(event) {
    event.preventDefault();
    if (!reservationToken) {
      setStep("seats");
      setError("Your seat hold expired. Please select your seats again.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const { data } = await http.post("/bookings", {
        flightId: id,
        passengers,
        selectedSeats: selected,
        travelClass: seatClass,
        reservationToken,
      });
      reservationRef.current = "";
      setReservationToken("");
      navigate(`/bookings/${data.booking._id}`, { state: { paymentMessage: data.paymentMessage } });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't complete this booking."));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="page-loading">Loading your flight...</div>;
  if (error && !flight) return <div className="page-container"><div className="notice notice-error">{error}</div><Link className="text-link" to="/">Back to search</Link></div>;
  if (!flight) return null;

  const remaining = expiry ? Math.max(0, Math.ceil((new Date(expiry) - Date.now()) / 1000)) : 0;
  const columns = [...new Set(visibleSeats.map((seat) => seat.seatNumber.replace(/^\d+/, "")))];
  return (
    <div className="page-container booking-flow">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to search</Link>
      <div className="booking-layout">
        <section>
          <div className="flight-detail-heading">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR JOURNEY</div>
            <h1>Choose your seat.</h1>
            <p>Pick the spot that makes the journey feel yours.</p>
          </div>
          <article className="journey-card">
            <div className="journey-date"><span>{formatDate(flight.departureTime)}</span><span>{flight.airline} · {flight.flightNumber}</span></div>
            <div className="journey-times">
              <div><strong>{formatTime(flight.departureTime)}</strong><span>{flight.source.airport}</span><small>{flight.source.city}</small></div>
              <div className="journey-middle"><span><Clock3 size={14} /> {Math.floor(flight.duration / 60)}h {flight.duration % 60}m</span><div /><small>Non-stop</small></div>
              <div className="journey-destination"><strong>{formatTime(flight.arrivalTime)}</strong><span>{flight.destination.airport}</span><small>{flight.destination.city}</small></div>
            </div>
          </article>
          {error && <div className="notice notice-error">{error}</div>}

          {step === "seats" ? (
            <div className="seat-picker">
              <div className="seat-picker-top"><div><h2>Your seat, your choice.</h2><p>Select {selected.length ? selected.length : "up to 9"} seat{selected.length === 1 ? "" : "s"} for this flight.</p></div>
                <select className="class-select" value={seatClass} onChange={(event) => { setSeatClass(event.target.value); setSelected([]); }} aria-label="Travel class">
                  {flight.travelClasses.map((travelClass) => <option value={travelClass} key={travelClass}>{travelClass.charAt(0).toUpperCase() + travelClass.slice(1)}</option>)}
                </select>
              </div>
              <div className="seat-legend"><span><i className="legend-seat" /> Available</span><span><i className="legend-seat legend-selected" /> Selected</span><span><i className="legend-seat legend-unavailable" /> Booked / held</span></div>
              <div className="seat-cabin">
                <div className="cabin-front"><Plane size={14} /> FRONT OF AIRCRAFT</div>
                <div className="seat-column-labels">{columns.map((column, index) => <span className={index === 3 ? "aisle-gap" : ""} key={column}>{column}</span>)}</div>
                {groupedSeats.map(([row, rowSeats]) => (
                  <div className="seat-row" key={row}>
                    <span className="seat-row-number">{row}</span>
                    <div className="seat-row-seats">
                      {rowSeats.map((seat, index) => {
                        const isSelected = selected.includes(seat.seatNumber);
                        return (
                          <button
                            type="button"
                            key={seat.seatNumber}
                            aria-label={`Seat ${seat.seatNumber}, ${isSelected ? "selected" : seat.status}`}
                            aria-pressed={isSelected}
                            disabled={seat.status !== "available" && !isSelected}
                            className={`seat-button ${isSelected ? "seat-button-selected" : ""} ${seat.status !== "available" ? "seat-button-unavailable" : ""} ${index === 3 ? "aisle-gap" : ""}`}
                            onClick={() => toggleSeat(seat)}
                          >{isSelected ? <Check size={14} /> : seat.seatNumber.replace(/^\d+/, "")}</button>
                        );
                      })}
                    </div>
                    <span className="seat-row-number">{row}</span>
                  </div>
                ))}
                <div className="cabin-exit">✦ &nbsp; EXIT ROW</div>
              </div>
              <div className="seat-picker-bottom"><span><Info size={15} /> Seat holds last 10 minutes.</span><button className="button button-dark" onClick={continueToPassengers} disabled={submitting || selected.length === 0}>{submitting ? "Holding seats..." : "Continue"} <ArrowRight size={16} /></button></div>
            </div>
          ) : (
            <form className="passenger-form-card" onSubmit={submitBooking}>
              <div className="passenger-form-heading"><div><h2>Who's flying?</h2><p>Passenger names should match the travel document.</p></div><div className="reservation-timer"><Clock3 size={14} /> Hold expires in {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</div></div>
              {passengers.map((passenger, index) => (
                <div className="passenger-fields" key={passenger.seatNumber}>
                  <div className="passenger-number"><UsersRound size={15} /> Passenger {index + 1}<span>Seat {passenger.seatNumber}</span></div>
                  <label className="form-field"><span>Full name</span><input value={passenger.fullName} onChange={(event) => setPassengers((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, fullName: event.target.value } : item))} minLength="2" maxLength="100" required placeholder="As shown on travel document" /></label>
                  <label className="form-field age-field"><span>Age</span><input type="number" min="1" max="120" value={passenger.age} onChange={(event) => setPassengers((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, age: event.target.value } : item))} required placeholder="Age" /></label>
                </div>
              ))}
              <div className="passenger-form-actions"><button type="button" className="button button-quiet" onClick={() => { http.delete(`/seats/reserve/${reservationToken}`).catch(() => {}); reservationRef.current = ""; setReservationToken(""); setExpiry(null); setStep("seats"); }}>Change seats</button><button className="button button-dark" disabled={submitting}>{submitting ? "Confirming..." : "Confirm booking"} <ArrowRight size={16} /></button></div>
              <div className="pending-payment-note"><ShieldCheck size={15} /> No payment is collected. Your booking is saved with payment status pending.</div>
            </form>
          )}
        </section>
        <aside className="fare-summary">
          <div className="fare-summary-top"><span className="eyebrow">YOUR FARE</span><span className="fare-class-pill">{seatClass}</span></div>
          <div className="fare-route"><span>{flight.source.airport}</span><ArrowRight size={14} /><span>{flight.destination.airport}</span></div>
          <div className="fare-line"><span>{seatClass.charAt(0).toUpperCase() + seatClass.slice(1)} × {selected.length || 1}</span><strong>${(fare * (selected.length || 1)).toFixed(2)}</strong></div>
          <div className="fare-line fare-total"><span>Total fare</span><strong>${(fare * (selected.length || 1)).toFixed(2)}</strong></div>
          <p>Taxes and fees are included in this demo fare.</p>
          <div className="fare-security"><ShieldCheck size={16} /> Secure seat reservation<br /><small>Payment is not collected in this demo.</small></div>
        </aside>
      </div>
    </div>
  );
}
