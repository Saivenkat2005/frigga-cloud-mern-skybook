import { ArrowRight, CalendarDays, ChevronRight, Plane, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import http, { getErrorMessage } from "../api/http.js";

function formatDate(value) {
  return value ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)) : "—";
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    http.get("/bookings/my")
      .then(({ data }) => setBookings(data.bookings))
      .catch((requestError) => setError(getErrorMessage(requestError, "We couldn't load your trips.")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container dashboard-page">
      <div className="dashboard-heading">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR SKYBOOK</div><h1>Your journeys,<br /><em>all together.</em></h1><p>Every booking and all the details, in one simple place.</p></div>
        <Link className="button button-dark" to="/">Find a flight <ArrowRight size={16} /></Link>
      </div>
      {error && <div className="notice notice-error">{error}</div>}
      {loading ? <div className="page-loading">Gathering your trip details...</div> : bookings.length ? (
        <section className="booking-list">
          {bookings.map((booking) => {
            const flight = booking.flightId;
            return (
              <article className="booking-list-card" key={booking._id}>
                <div className="booking-list-head">
                  <span className="booking-pnr"><Ticket size={15} /> PNR <strong>{booking.pnr}</strong></span>
                  <div className="booking-statuses"><span className={`status-pill status-${booking.bookingStatus}`}>{booking.bookingStatus}</span><span className="status-pill status-pending">payment pending</span></div>
                </div>
                {flight ? (
                  <div className="booking-list-body">
                    <div className="booking-airline"><span className="airline-logo"><Plane size={16} /></span><span>{flight.airline}<small>{flight.flightNumber}</small></span></div>
                    <div className="booking-list-route"><span><strong>{flight.source.airport}</strong><small>{flight.source.city}</small></span><i /><ArrowRight size={15} /><i /><span><strong>{flight.destination.airport}</strong><small>{flight.destination.city}</small></span></div>
                    <div className="booking-list-date"><CalendarDays size={15} /><span>{formatDate(flight.departureTime)}<small>{booking.selectedSeats.join(", ")} · {booking.travelClass}</small></span></div>
                    <div className="booking-list-price"><strong>${booking.totalFare.toFixed(2)}</strong><small>{booking.passengers.length} traveler{booking.passengers.length === 1 ? "" : "s"}</small></div>
                  </div>
                ) : <p className="muted-copy">Flight information is no longer available.</p>}
                <Link className="booking-list-link" to={`/bookings/${booking._id}`}>View booking details <ChevronRight size={16} /></Link>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="empty-state empty-state-large"><span className="empty-icon"><Ticket size={23} /></span><h2>Nothing on the itinerary yet.</h2><p>Your next story starts with a flight.</p><Link className="button button-dark" to="/">Explore flights <ArrowRight size={16} /></Link></div>
      )}
    </div>
  );
}
