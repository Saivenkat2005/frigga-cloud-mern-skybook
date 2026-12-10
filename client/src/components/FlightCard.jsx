import { ArrowRight, Armchair, Clock3, PlaneTakeoff } from "lucide-react";
import { Link } from "react-router-dom";

function formatTime(date) {
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(date));
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours}h ${remainder}m`;
}

export default function FlightCard({ flight }) {
  const fare = flight.fares?.economy ?? flight.fares?.business ?? flight.fares?.first;
  return (
    <article className="flight-card">
      <div className="airline-label">
        <span className="airline-logo"><PlaneTakeoff size={16} /></span>
        <span>{flight.airline}<small>{flight.flightNumber}</small></span>
      </div>
      <div className="flight-route">
        <div className="route-point">
          <strong>{formatTime(flight.departureTime)}</strong>
          <span>{flight.source.airport}</span>
          <small>{flight.source.city}</small>
        </div>
        <div className="route-duration">
          <span><Clock3 size={13} /> {formatDuration(flight.duration)}</span>
          <div className="route-line"><i /><i /><i /></div>
          <small>Non-stop</small>
        </div>
        <div className="route-point route-point-end">
          <strong>{formatTime(flight.arrivalTime)}</strong>
          <span>{flight.destination.airport}</span>
          <small>{flight.destination.city}</small>
        </div>
      </div>
      <div className="flight-card-bottom">
        <span className="seat-availability"><Armchair size={14} /> {flight.availableSeats} seats left</span>
        <div className="flight-price">
          <span>from</span><strong>${Number(fare).toFixed(0)}</strong><small>per traveler</small>
        </div>
        <Link className="button button-outline button-small" to={`/flights/${flight._id}`}>
          Select flight <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
