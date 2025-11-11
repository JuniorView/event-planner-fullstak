import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../services/api";
import type { Tag, EventItem } from "../../types";
import "./tagDetail.css"

// Funktion zur Bestimmung einer hellen oder dunklen Textfarbe basierend auf der Hintergrundfarbe (aus TagList kopiert)
function getContrastColor(hexcolor: string): string {
    const color = hexcolor.startsWith('#') ? hexcolor.slice(1) : hexcolor;
    const r = parseInt(color.substring(0, 2), 16) || 0;
    const g = parseInt(color.substring(2, 4), 16) || 0;
    const b = parseInt(color.substring(4, 6), 16) || 0;
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#ffffff';
}

export default function TagDetail() {
    const { id } = useParams<{ id: string }>();
    const [tag, setTag] = useState<Tag | null>(null);
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        async function fetchData() {
            try {
                setLoading(true);
                // Hole Tag
                const tRes = await api.get<Tag>(`/tags/${id}`);
                setTag(tRes.data);

                // Hole alle Events und filtere nach diesem Tag
                const eRes = await api.get<EventItem[]>("/events");
                const filtered = eRes.data.filter((ev) =>
                    // Sicherstellen, dass ev.tags existiert, bevor .some aufgerufen wird
                    ev.tags && Array.isArray(ev.tags) && ev.tags.some((t) => t._id === id)
                );
                setEvents(filtered);
            } catch (e: any) {
                setError(e?.message ?? "Fehler beim Laden");
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [id]);

    if (loading) return <p className="loading-message">Lade Daten…</p>;
    if (error || !tag) return <p className="error-message">{error || "Tag nicht gefunden"}</p>;

    // Berechne die Kontrastfarbe für den Tag-Namen
    const textColor = getContrastColor(tag.color || '#cccccc');

    return (
        <div className="tag-detail-container">
            <div className="detail-header">
                {/* Dynamisches Styling für das Tag-Element */}
                <h2
                    className="tag-display-title"
                    style={{
                        backgroundColor: tag.color || '#cccccc',
                        color: textColor
                    }}
                >
                    🏷️ {tag.name}
                </h2>
                <div className="detail-actions">
                    <Link to={`/tags/edit/${tag._id}`} className="btn-primary">
                        ✏️ Bearbeiten
                    </Link>
                </div>
            </div>

            <div className="detail-section">
                <h3>Events mit diesem Tag</h3>
                <ul className="event-list-detail">
                    {events.length > 0 ? (
                        events.map((ev) => (
                            <li key={ev._id} className="event-list-item-detail">
                                <Link to={`/events/${ev._id}`} className="event-title-link">
                                    {ev.title}
                                </Link>
                                <span className="event-date-status">
                                    🗓️ {new Date(ev.date).toLocaleDateString("de-DE")}
                                </span>
                            </li>
                        ))
                    ) : (
                        <li className="list-empty">Keine Events mit diesem Tag gefunden.</li>
                    )}
                </ul>
            </div>

            <Link to="/tags" className="back-link">
                ← Zurück zur Tag‑Liste
            </Link>
        </div>
    );
}