import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../../services/api";
import type { Participant } from "../../types";
import "./ParticipantList.css"

export default function ParticipantList() {
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const location = useLocation();

    useEffect(() => {
        api.get<Participant[]>("/participants")
            .then(res => setParticipants(res.data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [location.state]); // Daten neu laden, wenn wir von einer anderen Seite hierher navigieren

    async function onDelete(id: string) {
        if (!confirm("Diesen Teilnehmer wirklich löschen?")) return;

        try {
            await api.delete(`/participants/${id}`);
            // Entferne den Teilnehmer aus dem State
            setParticipants(participants.filter(p => p._id !== id));
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Fehler beim Löschen des Teilnehmers.");
        }
    }

    if (loading) return <p className="loading-message">Lade Teilnehmer*innen…</p>;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="participant-list-container">
            <div className="list-header">
                <h1>👤 Alle Teilnehmer*innen</h1>
                <Link to="/participants/new" className="btn-primary">
                    + Neue*r Teilnehmer*in
                </Link>
            </div>

            {participants.length === 0 ? (
                <p className="no-events-message">Noch keine Teilnehmer*innen vorhanden.</p>
            ) : (
                <ul className="participant-list">
                    {participants.map(p => (
                        <li key={p._id} className="participant-list-item">
                            <span className="participant-info">
                                <strong>{p.name}</strong> – {p.email}
                            </span>
                            <div className="participant-actions">
                                <Link to={`/participants/${p._id}`} className="btn-link">
                                    Details
                                </Link>
                                <Link to={`/participants/edit/${p._id}`} className="btn-link">
                                    Bearbeiten
                                </Link>
                                <button onClick={() => onDelete(p._id)} className="btn-delete">
                                    Löschen
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}