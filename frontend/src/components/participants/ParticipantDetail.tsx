import {useEffect, useState} from "react";
import {useParams} from 'react-router-dom';
import { api } from "../../services/api.ts"
import type {Participant,EventItem} from "../../types.ts";
import {Link} from "react-router-dom";
import "./ParticipantDetail.css"
export default function ParticipantDetail () {
    const {id} = useParams<{id: string}>();
    const [participant, setParticipant] = useState<Participant | null>(null); // State-Name korrigiert
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if(!id) return;
        async function fetchData() {
            try{
                setLoading(true);
                // Hole Teilnehmer
                const pRes = await api.get<Participant>(`/participants/${id}`);
                setParticipant(pRes.data); // Setze den korrigierten State-Namen

                // Hole Events dieser Person
                const eRes = await api.get<EventItem[]>(`/participants/${id}/events`);
                setEvents(eRes.data);

            } catch (e:any) {
                setError(e?.message ?? "Error while loading participants");
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [id]);

    if (loading) return <p className="loading-message">Loading participant data...</p>;
    if (error || !participant) return <p className="error-message">{error || "Participant not found"}</p>;

    return (
        <div className="participant-detail-container">
            <div className="detail-header">
                <h2 className="detail-title">👤 {participant.name}</h2>
                <div className="detail-actions">
                    <Link to={`/participants/edit/${participant._id}`} className="btn-primary">
                        ✏️ Edit
                    </Link>
                </div>
            </div>

            <div className="participant-info-card">
                <p className="detail-item">
                    <strong>📧 E-Mail:</strong> {participant.email}
                </p>
            </div>

            <div className="detail-section">
                <h3>🗓️ Events of {participant.name}</h3>
                <ul className="event-list-detail">
                    {events.length > 0 ? (
                        events.map((ev) => {
                            const eventDate = new Date(ev.date);
                            const isPast = eventDate < new Date();
                            const statusClass = isPast ? "event-status-past" : "event-status-upcoming";

                            return (
                                <li key={ev._id} className="event-list-item-detail">
                                    <Link to={`/events/${ev._id}`} className="event-title-link">
                                        {ev.title}
                                    </Link>
                                    <span className="event-date-status">
                                        {eventDate.toLocaleDateString("de-DE")}
                                        <span className={statusClass}>
                                            {isPast ? "Past" : "Upcoming"}
                                        </span>
                                    </span>
                                </li>
                            );
                        })
                    ) : (
                        <li className="list-empty">No Events found.</li>
                    )}
                </ul>
            </div>

            <Link to="/participants" className="back-link">
                ← Back to List
            </Link>
        </div>
    );
}