import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock3, Plane, ShieldCheck, Ticket } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import http, { getErrorMessage } from "../api/http.js";

function formatTime(date) {
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(date));
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date(date));
}

export default function BookingDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    http.get(`/bookings/${id}`)
      .then(({ data }) => setBooking(data.booking))
      .catch((requestError) => setError(getErrorMessage(requestError, "We couldn't load this booking.")))
      .finally(() => setLoading(false));
  }, [id]);

  async function cancelBooking() {
    if (!window.confirm("Cancel this reservation? The seats will be returned to the available inventory.")) return;
    setCancelling(true);
    setError("");
    try {
      const { data } = await http.patch(`/bookings/${id}/cancel`);
      setBooking((current) => ({ ...current, bookingStatus: data.booking.bookingStatus }));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't cancel this booking."));
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <div className="page-loading">Opening your booking...</div>;
  if (error && !booking) return <div className="page-container"><div className="notice notice-error">{error}</div><Link className="text-link" to="/bookings">Back to bookings</Link></div>;
  if (!booking?.flightId) return null;

  const flight = booking.flightId;
  return (
    <div className="page-container booking-detail-page">
      <Link to="/bookings" className="back-link"><ArrowLeft size={16} /> All bookings</Link>
      <div className="confirmation-banner">
        <div className="confirmation-icon"><CheckCircle2 size={26} /></div>
        <div><div className="eyebrow eyebrow-light">RESERVATION SAVED</div><h1>Your seat is waiting.</h1><p>Your booking is securely recorded. Payment remains pending in this demo.</p></div>
        <div className="confirmation-pnr"><span>YOUR BOOKING REFERENCE</span><strong>{booking.pnr}</strong></div>
      </div>
      {error && <div className="notice notice-error">{error}</div>}
      {location.state?.paymentMessage && <div className="notice notice-info"><ShieldCheck size={16} /> {location.state.paymentMessage}</div>}
      <div className="detail-grid">
        <div className="booking-detail-main">
          <section className="detail-card">
            <div className="detail-card-heading"><span><Plane size={17} /> Flight details</span><span className={`status-pill status-${booking.bookingStatus}`}>{booking.bookingStatus}</span></div>
            <div className="detail-flight-title"><span className="airline-logo"><Plane size={17} /></span><span>{flight.airline}<small>{flight.flightNumber} · {booking.travelClass}</small></span></div>
            <div className="detail-route">
              <div><strong>{formatTime(flight.departureTime)}</strong><span>{flight.source.airport}</span><small>{flight.source.city}<br />{flight.source.airportName}</small></div>
              <div className="detail-route-line"><Clock3 size={14} /><i /><span>{Math.floor(flight.duration / 60)}h {flight.duration % 60}m</span></div>
              <div><strong>{formatTime(flight.arrivalTime)}</strong><span>{flight.destination.airport}</span><small>{flight.destination.city}<br />{flight.destination.airportName}</small></div>
            </div>
            <div className="detail-date-line"><CalendarDays size={16} /> {formatDate(flight.departureTime)}</div>
          </section>
          <section className="detail-card passenger-detail-card">
            <div className="detail-card-heading"><span><Ticket size={17} /> Passenger details</span><span>{booking.passengers.length} traveler{booking.passengers.length === 1 ? "" : "s"}</span></div>
            {booking.passengers.map((passenger, index) => <div className="passenger-detail-row" key={`${passenger.seatNumber}-${index}`}><div><span className="passenger-avatar">{passenger.fullName.charAt(0).toUpperCase()}</span><span><strong>{passenger.fullName}</strong><small>Passenger {index + 1} · age {passenger.age}</small></span></div><span className="seat-pill">Seat {passenger.seatNumber}</span></div>)}
          </section>
        </div>
        <aside className="detail-card fare-detail-card">
          <div className="detail-card-heading"><span>Fare summary</span></div>
          <div className="detail-fare-line"><span>{booking.travelClass} · {booking.passengers.length} traveler{booking.passengers.length === 1 ? "" : "s"}</span><span>${booking.totalFare.toFixed(2)}</span></div>
          <div className="detail-fare-line"><span>Taxes & fees</span><span>Included</span></div>
          <div className="detail-fare-total"><span>Total</span><strong>${booking.totalFare.toFixed(2)}</strong></div>
          <div className="payment-status-block"><span>Payment status</span><strong className={`status-pill status-${booking.paymentStatus}`}>{booking.paymentStatus}</strong><small>No external payment was processed.</small></div>
          {booking.bookingStatus === "confirmed" && new Date(flight.departureTime) > new Date() && <button className="button button-danger" onClick={cancelBooking} disabled={cancelling}>{cancelling ? "Cancelling..." : "Cancel reservation"}</button>}
          <Link className="button button-outline detail-back-button" to="/bookings">Manage bookings <ArrowRight size={15} /></Link>
        </aside>
      </div>
    </div>
  );
}
