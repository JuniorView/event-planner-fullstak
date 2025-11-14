import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import type { EventItem, Tag } from "../../types";
import "./EventList.css";

export default function EventList() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter-States
    const [query, setQuery] = useState("");
    const [filterTag, setFilterTag] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // Tags für Dropdown
    const [allTags, setAllTags] = useState<Tag[]>([]);

    // Events laden
    useEffect(() => {
        api.get<EventItem[]>("/events")
            .then(res => setEvents(res.data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    // Tags laden
    useEffect(() => {
        api.get<Tag[]>("/tags")
            .then(res => setAllTags(res.data))
            .catch(err => console.error(err));
    }, []);

    if (loading) return <p className="loading-message">Loading Event</p>;
    if (error) return <p className="error-message">{error}</p>;

    // Events filtern (clientseitig)
    const filteredEvents = events.filter(ev => {
        const matchesQuery = ev.title.toLowerCase().includes(query.toLowerCase());
        // Stellen Sie sicher, dass ev.tags existiert und ein Array ist, bevor Sie some aufrufen
        const matchesTag = filterTag ? (ev.tags && Array.isArray(ev.tags) && ev.tags.some(t => t._id === filterTag)) : true;
        const matchesFrom = fromDate ? new Date(ev.date) >= new Date(fromDate) : true;
        const matchesTo = toDate ? new Date(ev.date) <= new Date(toDate) : true;
        return matchesQuery && matchesTag && matchesFrom && matchesTo;
    });

    return (
        <div className="event-list-container">
            <div className="event-header">
                <h1>📅 Upcoming Events </h1>
                <Link to="/events/new" className="btn-primary">
                    + New Event
                </Link>
            </div>

            {/* Such- & Filter-UI */}
            <div className="event-filters">
                <input
                    className="event-filter-input"
                    placeholder="Search by Title"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <select
                    className="event-filter-select"
                    value={filterTag}
                    onChange={(e) => setFilterTag(e.target.value)}
                >
                    <option value="">All Tags</option>
                    {allTags.map(t => (
                        <option key={t._id} value={t._id}>
                            {t.name}
                        </option>
                    ))}
                </select>
                <input
                    className="event-filter-input"
                    type="date"
                    value={fromDate}
                    onChange={e => setFromDate(e.target.value)}
                />
                <input
                    className="event-filter-input"
                    type="date"
                    value={toDate}
                    onChange={e => setToDate(e.target.value)}
                />
                <button
                    className="event-filter-reset"
                    onClick={() => {
                        setQuery("");
                        setFilterTag("");
                        setFromDate("");
                        setToDate("");
                    }}
                >
                   Reset Filter
                </button>
            </div>

            {/* Gefilterte Events anzeigen */}
            {filteredEvents.length === 0 ? (
                <p className="no-events-message">No events found matching the filters.</p>
            ) : (
                <ul className="event-list">
                    {filteredEvents.map(event => (
                        <li key={event._id} className="event-list-item">
                            <Link to={`/events/${event._id}`} className="event-title-link">
                                <strong>{event.title}</strong>
                            </Link>
                            <div className="event-details">
                                <span className="event-location">📍 {event.location || "location unknown"}</span>
                                <span className="event-date">🗓️ {new Date(event.date).toLocaleDateString("de-DE")}</span>
                            </div>
                            <div className="event-tags">
                                {event.tags && Array.isArray(event.tags) && event.tags.map(tag => (
                                    <span key={tag._id} className="event-tag">🏷️ {tag.name}</span>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}