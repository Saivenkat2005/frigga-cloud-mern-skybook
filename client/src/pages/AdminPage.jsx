import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Plane,
  Plus,
  RefreshCw,
  UsersRound,
} from "lucide-react";
import http, { getErrorMessage } from "../api/http.js";

function localDateTime(daysAhead = 7) {
  const date = new Date(Date.now() + daysAhead * 86400000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

const emptyFlightForm = () => ({
  flightNumber: "",
  airline: "",
  sourceCity: "",
  sourceAirport: "",
  sourceAirportName: "",
  destinationCity: "",
  destinationAirport: "",
  destinationAirportName: "",
  departureTime: localDateTime(),
  arrivalTime: localDateTime(7),
  economy: "149",
  business: "479",
  first: "899",
  economyRows: "15",
  businessRows: "4",
  firstRows: "2",
  status: "scheduled",
});

function fromFlight(flight) {
  const toLocal = (value) => {
    const date = new Date(value);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  };
  return {
    flightNumber: flight.flightNumber,
    airline: flight.airline,
    sourceCity: flight.source.city,
    sourceAirport: flight.source.airport,
    sourceAirportName: flight.source.airportName,
    destinationCity: flight.destination.city,
    destinationAirport: flight.destination.airport,
    destinationAirportName: flight.destination.airportName,
    departureTime: toLocal(flight.departureTime),
    arrivalTime: toLocal(flight.arrivalTime),
    economy: String(flight.fares.economy ?? ""),
    business: String(flight.fares.business ?? ""),
    first: String(flight.fares.first ?? ""),
    economyRows: String(flight.seatLayout.find((item) => item.seatClass === "economy")?.rows ?? 0),
    businessRows: String(flight.seatLayout.find((item) => item.seatClass === "business")?.rows ?? 0),
    firstRows: String(flight.seatLayout.find((item) => item.seatClass === "first")?.rows ?? 0),
    status: flight.status,
  };
}

const classLayout = [
  { seatClass: "economy", rows: 15, columns: ["A", "B", "C", "D", "E", "F"] },
  { seatClass: "business", rows: 4, columns: ["A", "C", "D", "F"] },
  { seatClass: "first", rows: 2, columns: ["A", "C", "D", "F"] },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [flights, setFlights] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [flightForm, setFlightForm] = useState(emptyFlightForm());
  const [editingFlight, setEditingFlight] = useState("");
  const [showFlightForm, setShowFlightForm] = useState(false);
  const [changeInventory, setChangeInventory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dashboard, flightResult, bookingResult, passengerResult] = await Promise.all([
        http.get("/admin/dashboard"),
        http.get("/flights?includeInactive=true"),
        http.get("/admin/bookings"),
        http.get("/admin/passengers"),
      ]);
      setStats(dashboard.data.stats);
      setFlights(flightResult.data.flights);
      setBookings(bookingResult.data.bookings);
      setPassengers(passengerResult.data.passengers);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't load the administrator dashboard."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  function startCreate() {
    setEditingFlight("");
    setFlightForm(emptyFlightForm());
    setShowFlightForm(true);
    setChangeInventory(false);
    setError("");
    setNotice("");
  }

  function startEdit(flight) {
    setEditingFlight(flight._id);
    setFlightForm(fromFlight(flight));
    setShowFlightForm(true);
    setChangeInventory(false);
    setError("");
    setNotice("");
  }

  async function submitFlight(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      flightNumber: flightForm.flightNumber,
      airline: flightForm.airline,
      source: {
        city: flightForm.sourceCity,
        airport: flightForm.sourceAirport,
        airportName: flightForm.sourceAirportName,
      },
      destination: {
        city: flightForm.destinationCity,
        airport: flightForm.destinationAirport,
        airportName: flightForm.destinationAirportName,
      },
      departureTime: new Date(flightForm.departureTime).toISOString(),
      arrivalTime: new Date(flightForm.arrivalTime).toISOString(),
      fares: {
        economy: Number(flightForm.economy),
        business: Number(flightForm.business),
        first: Number(flightForm.first),
      },
      status: flightForm.status,
      ...(editingFlight && !changeInventory
        ? {}
        : {
            travelClasses: [
              Number(flightForm.economyRows) > 0 && "economy",
              Number(flightForm.businessRows) > 0 && "business",
              Number(flightForm.firstRows) > 0 && "first",
            ].filter(Boolean),
            seatLayout: [
              Number(flightForm.economyRows) > 0 && {
                seatClass: "economy",
                rows: Number(flightForm.economyRows),
                columns: ["A", "B", "C", "D", "E", "F"],
              },
              Number(flightForm.businessRows) > 0 && {
                seatClass: "business",
                rows: Number(flightForm.businessRows),
                columns: ["A", "C", "D", "F"],
              },
              Number(flightForm.firstRows) > 0 && {
                seatClass: "first",
                rows: Number(flightForm.firstRows),
                columns: ["A", "C", "D", "F"],
              },
            ].filter(Boolean),
          }),
    };
    try {
      if (editingFlight) await http.put(`/flights/${editingFlight}`, payload);
      else await http.post("/flights", payload);
      setNotice(editingFlight ? "Flight schedule and fares updated." : "Flight and seat inventory created.");
      setShowFlightForm(false);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't save this flight."));
    } finally {
      setSaving(false);
    }
  }

  async function deactivateFlight(flight) {
    if (!window.confirm(`Deactivate ${flight.flightNumber}? It will be removed from passenger search.`)) return;
    setError("");
    try {
      await http.delete(`/flights/${flight._id}`);
      setNotice(`${flight.flightNumber} deactivated.`);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't deactivate this flight."));
    }
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: <ClipboardList size={16} /> },
    { id: "flights", label: "Flights", icon: <Plane size={16} /> },
    { id: "bookings", label: "Bookings", icon: <CalendarDays size={16} /> },
    { id: "passengers", label: "Passengers", icon: <UsersRound size={16} /> },
  ];

  return (
    <div className="page-container admin-page">
      <div className="admin-heading">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> SKYBOOK OPERATIONS</div><h1>Good morning,<br /><em>administrator.</em></h1><p>Your reservation system at a glance.</p></div>
        <button className="button button-outline" onClick={loadData} disabled={loading}><RefreshCw size={15} className={loading ? "spin-icon" : ""} /> Refresh dashboard</button>
      </div>
      {error && <div className="notice notice-error">{error}</div>}
      {notice && <div className="notice notice-success">{notice}</div>}
      <div className="admin-tabs">{tabs.map((tab) => <button key={tab.id} className={activeTab === tab.id ? "admin-tab admin-tab-active" : "admin-tab"} onClick={() => setActiveTab(tab.id)}>{tab.icon}{tab.label}{tab.id === "flights" && <span>{flights.length}</span>}</button>)}</div>

      {loading && !stats ? <div className="page-loading">Loading live database statistics...</div> : null}
      {activeTab === "overview" && stats && (
        <section className="admin-overview">
          <div className="stat-grid">
            <article className="stat-card"><span className="stat-icon stat-blue"><Plane size={18} /></span><span className="stat-label">Total flights</span><strong>{stats.totalFlights}</strong><small>Active schedules</small></article>
            <article className="stat-card"><span className="stat-icon stat-green"><CalendarDays size={18} /></span><span className="stat-label">Total bookings</span><strong>{stats.totalBookings}</strong><small><ArrowUpRight size={13} /> All reservations</small></article>
            <article className="stat-card"><span className="stat-icon stat-violet"><UsersRound size={18} /></span><span className="stat-label">Passengers</span><strong>{stats.totalPassengers}</strong><small>Registered accounts</small></article>
            <article className="stat-card"><span className="stat-icon stat-yellow"><CircleDollarSign size={18} /></span><span className="stat-label">Verified revenue</span><strong>${Number(stats.verifiedRevenue).toFixed(2)}</strong><small>Successful payments only</small></article>
          </div>
          <div className="admin-overview-grid">
            <div className="admin-panel">
              <div className="panel-heading"><div><h2>Booking activity</h2><p>Current reservation statuses</p></div><CalendarDays size={17} /></div>
              <div className="booking-status-breakdown"><div><span className="breakdown-dot dot-confirmed" /><span>Confirmed</span><strong>{stats.confirmedBookings}</strong></div><div><span className="breakdown-dot dot-cancelled" /><span>Cancelled</span><strong>{stats.cancelledBookings}</strong></div></div>
              <div className="status-progress"><span style={{ width: `${stats.totalBookings ? (stats.confirmedBookings / stats.totalBookings) * 100 : 0}%` }} /></div>
              <p className="panel-footnote">Revenue counts only payments verified as successful. The demonstration payment workflow remains pending.</p>
            </div>
            <div className="admin-panel admin-note-panel"><span className="admin-note-icon"><ShieldCheck size={19} /></span><div><h2>Inventory note</h2><p>Flight schedules, fares, reservations and passenger details are stored in the connected SkyBook database. This dashboard does not display live airline inventory.</p></div></div>
          </div>
        </section>
      )}

      {activeTab === "flights" && (
        <section className="admin-panel data-panel">
          <div className="panel-heading"><div><h2>Flight schedule</h2><p>Manage routes, departure times, fares, and inventory.</p></div><button className="button button-dark button-small" onClick={startCreate}><Plus size={15} /> Add flight</button></div>
          {showFlightForm && (
            <form className="flight-admin-form" onSubmit={submitFlight}>
              <div className="flight-form-title"><h3>{editingFlight ? "Edit flight" : "Create a flight"}</h3><span>{editingFlight ? "Schedule and fares can be edited without changing existing reservations." : "Create a scheduled flight with class-based seat inventory."}</span></div>
              <div className="admin-form-grid admin-form-three">
                <label className="form-field"><span>Flight number</span><input value={flightForm.flightNumber} onChange={(event) => setFlightForm({ ...flightForm, flightNumber: event.target.value })} required /></label>
                <label className="form-field"><span>Airline</span><input value={flightForm.airline} onChange={(event) => setFlightForm({ ...flightForm, airline: event.target.value })} required /></label>
                <label className="form-field"><span>Status</span><select value={flightForm.status} onChange={(event) => setFlightForm({ ...flightForm, status: event.target.value })}><option value="scheduled">Scheduled</option><option value="delayed">Delayed</option><option value="cancelled">Cancelled</option><option value="inactive">Inactive</option></select></label>
              </div>
              <div className="admin-form-grid admin-form-three">
                <label className="form-field"><span>Origin city</span><input value={flightForm.sourceCity} onChange={(event) => setFlightForm({ ...flightForm, sourceCity: event.target.value })} required /></label>
                <label className="form-field"><span>Origin airport code</span><input value={flightForm.sourceAirport} onChange={(event) => setFlightForm({ ...flightForm, sourceAirport: event.target.value })} maxLength="4" required /></label>
                <label className="form-field"><span>Origin airport name</span><input value={flightForm.sourceAirportName} onChange={(event) => setFlightForm({ ...flightForm, sourceAirportName: event.target.value })} required /></label>
              </div>
              <div className="admin-form-grid admin-form-three">
                <label className="form-field"><span>Destination city</span><input value={flightForm.destinationCity} onChange={(event) => setFlightForm({ ...flightForm, destinationCity: event.target.value })} required /></label>
                <label className="form-field"><span>Destination airport code</span><input value={flightForm.destinationAirport} onChange={(event) => setFlightForm({ ...flightForm, destinationAirport: event.target.value })} maxLength="4" required /></label>
                <label className="form-field"><span>Destination airport name</span><input value={flightForm.destinationAirportName} onChange={(event) => setFlightForm({ ...flightForm, destinationAirportName: event.target.value })} required /></label>
              </div>
              <div className="admin-form-grid admin-form-five">
                <label className="form-field"><span>Departure</span><input type="datetime-local" value={flightForm.departureTime} onChange={(event) => setFlightForm({ ...flightForm, departureTime: event.target.value })} required /></label>
                <label className="form-field"><span>Arrival</span><input type="datetime-local" value={flightForm.arrivalTime} onChange={(event) => setFlightForm({ ...flightForm, arrivalTime: event.target.value })} required /></label>
                <label className="form-field"><span>Economy fare ($)</span><input type="number" min="0" step="0.01" value={flightForm.economy} onChange={(event) => setFlightForm({ ...flightForm, economy: event.target.value })} required /></label>
                <label className="form-field"><span>Business fare ($)</span><input type="number" min="0" step="0.01" value={flightForm.business} onChange={(event) => setFlightForm({ ...flightForm, business: event.target.value })} required /></label>
                <label className="form-field"><span>First fare ($)</span><input type="number" min="0" step="0.01" value={flightForm.first} onChange={(event) => setFlightForm({ ...flightForm, first: event.target.value })} required /></label>
              </div>
              <div className="inventory-editor">
                {editingFlight && <label className="inventory-toggle"><input type="checkbox" checked={changeInventory} onChange={(event) => setChangeInventory(event.target.checked)} /><span>Replace seat inventory</span><small>Only possible when no bookings or temporary seat holds exist.</small></label>}
                {(!editingFlight || changeInventory) && <div className="admin-form-grid admin-form-three">
                  <label className="form-field"><span>Economy rows (6 seats each)</span><input type="number" min="0" max="100" value={flightForm.economyRows} onChange={(event) => setFlightForm({ ...flightForm, economyRows: event.target.value })} /></label>
                  <label className="form-field"><span>Business rows (4 seats each)</span><input type="number" min="0" max="100" value={flightForm.businessRows} onChange={(event) => setFlightForm({ ...flightForm, businessRows: event.target.value })} /></label>
                  <label className="form-field"><span>First rows (4 seats each)</span><input type="number" min="0" max="100" value={flightForm.firstRows} onChange={(event) => setFlightForm({ ...flightForm, firstRows: event.target.value })} /></label>
                </div>}
              </div>
              <div className="admin-form-actions"><button type="button" className="button button-quiet" onClick={() => setShowFlightForm(false)}>Close</button><button className="button button-dark" disabled={saving}>{saving ? "Saving..." : editingFlight ? "Save changes" : "Create flight"} <ArrowUpRight size={15} /></button></div>
            </form>
          )}
          {loading && !flights.length ? <div className="page-loading">Loading flights...</div> : flights.length ? (
            <div className="table-scroll"><table className="data-table"><thead><tr><th>Flight</th><th>Route</th><th>Departure</th><th>Seats</th><th>Economy</th><th>Status</th><th>Actions</th></tr></thead><tbody>
              {flights.map((flight) => <tr key={flight._id}>
                <td><strong>{flight.flightNumber}</strong><small>{flight.airline}</small></td>
                <td>{flight.source.airport} <ArrowUpRight size={12} /> {flight.destination.airport}<small>{flight.source.city} to {flight.destination.city}</small></td>
                <td>{new Date(flight.departureTime).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
                <td>{flight.availableSeats} / {flight.totalSeats}</td><td>${Number(flight.fares.economy || 0).toFixed(0)}</td>
                <td><span className={`status-pill status-${flight.status}`}>{flight.status}</span></td>
                <td><div className="table-actions"><button onClick={() => startEdit(flight)}>Edit</button>{flight.status !== "inactive" && <button className="table-action-danger" onClick={() => deactivateFlight(flight)}>Deactivate</button>}</div></td>
              </tr>)}
            </tbody></table></div>
          ) : <div className="empty-state"><h3>No flight schedules yet.</h3><p>Create the first flight to start your inventory.</p></div>}
        </section>
      )}

      {activeTab === "bookings" && <section className="admin-panel data-panel"><div className="panel-heading"><div><h2>All bookings</h2><p>Passenger reservations and current status.</p></div><span className="table-count">{bookings.length} records</span></div>{bookings.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>PNR</th><th>Passenger</th><th>Flight</th><th>Seats</th><th>Fare</th><th>Booking / payment</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking._id}><td><strong>{booking.pnr}</strong><small>{new Date(booking.createdAt).toLocaleDateString()}</small></td><td>{booking.userId?.name || "—"}<small>{booking.userId?.email}</small></td><td>{booking.flightId?.flightNumber || "—"}<small>{booking.flightId?.source.airport} → {booking.flightId?.destination.airport}</small></td><td>{booking.selectedSeats.join(", ")}</td><td>${booking.totalFare.toFixed(2)}</td><td><span className={`status-pill status-${booking.bookingStatus}`}>{booking.bookingStatus}</span><small><span className={`status-pill status-${booking.paymentStatus}`}>{booking.paymentStatus}</span></small></td></tr>)}</tbody></table></div> : <div className="empty-state"><h3>No bookings yet.</h3></div>}</section>}

      {activeTab === "passengers" && <section className="admin-panel data-panel"><div className="panel-heading"><div><h2>Passenger directory</h2><p>Registered accounts and join date.</p></div><span className="table-count">{passengers.length} passengers</span></div>{passengers.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Passenger</th><th>Email</th><th>Joined</th><th>Account</th></tr></thead><tbody>{passengers.map((passenger) => <tr key={passenger._id}><td><strong>{passenger.name}</strong></td><td>{passenger.email}</td><td>{new Date(passenger.createdAt).toLocaleDateString()}</td><td><span className="status-pill status-confirmed">passenger</span></td></tr>)}</tbody></table></div> : <div className="empty-state"><h3>No passengers registered yet.</h3></div>}</section>}
    </div>
  );
}
