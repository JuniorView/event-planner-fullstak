import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import type { EventItem, Participant, Tag } from "../../types";
import "./EventsDetail.css"

export default function EventDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [event, setEvent] = useState<EventItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Daten für Dropdowns (Teilnehmer & Tags)
    const [allParticipants, setAllParticipants] = useState<Participant[]>([]);
    const [allTags, setAllTags] = useState<Tag[]>([]);
    const [selectedParticipant, setSelectedParticipant] = useState("");
    const [selectedTag, setSelectedTag] = useState("");

    // Hilfsfunktion zum Neuladen des Events
    const refetchEvent = async () => {
        if (!id) return;
        const res = await api.get<EventItem>(`/events/${id}`);
        setEvent(res.data);
    };

    useEffect(() => {
        if (!id) return;

        async function fetchEventAndDropdownData() {
            try {
                setLoading(true);
                // Parallel Event und Dropdown-Daten holen
                const [eventRes, pRes, tRes] = await Promise.all([
                    api.get<EventItem>(`/events/${id}`),
                    api.get<Participant[]>("/participants"),
                    api.get<Tag[]>("/tags"),
                ]);

                setEvent(eventRes.data);
                setAllParticipants(pRes.data);
                setAllTags(tRes.data);
            } catch (e: any) {
                setError(e?.message || "Fehler beim Laden");
            } finally {
                setLoading(false);
            }
        }

        fetchEventAndDropdownData();
    }, [id]);

    // Teilnehmer zuordnen
    async function addParticipant() {
        if (!id || !selectedParticipant) return;
        try {
            await api.patch(`/events/${id}/addParticipant/${selectedParticipant}`);
            await refetchEvent(); // Event-Daten aktualisieren
            setSelectedParticipant("");
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Fehler beim Hinzufügen des Teilnehmers");
        }
    }

    // Teilnehmer entfernen
    async function removeParticipant(partId: string) {
        if (!id) return;
        try {
            await api.patch(`/events/${id}/removeParticipant/${partId}`);
            await refetchEvent();
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Fehler beim Entfernen des Teilnehmers");
        }
    }

    // Tag hinzufügen
    async function addTag() {
        if (!id || !selectedTag) return;
        try {
            // Tag-Route: /events/:tagId/addTagToEvent/:eventId
            await api.patch(`/events/${selectedTag}/addTagToEvent/${id}`);
            await refetchEvent();
            setSelectedTag("");
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Fehler beim Hinzufügen des Tags");
        }
    }

    // Tag entfernen
    async function removeTag(tagId: string) {
        if (!id) return;
        try {
            // Tag-Route: /events/:tagId/removeTag/:eventId
            await api.patch(`/events/${tagId}/removeTag/${id}`);
            await refetchEvent();
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Fehler beim Entfernen des Tags");
        }
    }

    if (loading) return <p className="loading-message">Lade Event...</p>;
    if (error || !event) return <p className="error-message">{error || "Event nicht gefunden"}</p>;

    // Filtern der Dropdowns, um bereits hinzugefügte Elemente auszuschließen
    const availableParticipants = allParticipants.filter(
        (p) => !event.participants.some((ep) => ep._id === p._id)
    );
    const availableTags = allTags.filter(
        (t) => !event.tags.some((et) => et._id === t._id)
    );

    return (
        <div className="event-detail-container">
            <div className="detail-header">
                <h2 className="detail-title">🎉 {event.title}</h2>
                <div className="detail-actions">
                    <button
                        onClick={() => navigate(`/events/edit/${event._id}`)}
                        className="btn-primary"
                    >
                        ✏️ Bearbeiten
                    </button>
                    <button
                        onClick={() => navigate("/events")}
                        className="btn-secondary"
                    >
                        Zurück zur Liste
                    </button>
                </div>
            </div>

            <div className="detail-content">
                <div className="detail-info">
                    <p className="detail-item">
                        <strong>📍 Ort:</strong> {event.location || "Ort unbekannt"}
                    </p>
                    <p className="detail-item">
                        <strong>🗓️ Datum:</strong> {new Date(event.date).toLocaleString("de-DE")}
                    </p>
                    <p className="detail-description">
                        <strong>📜 Beschreibung:</strong> {event.description || "Keine Beschreibung vorhanden."}
                    </p>
                </div>
                {event.image && (
                    <div className="detail-image-wrapper">
                        <img src={event.image} alt={`Bild für ${event.title}`} className="detail-image" />
                    </div>
                )}
            </div>

            <div className="detail-section">
                <h3>👥 Teilnehmer*innen</h3>
                <ul className="participant-list">
                    {event.participants.length > 0 ? (
                        event.participants.map((p) => (
                            <li key={p._id} className="participant-item">
                                <span>{p.name} ({p.email})</span>
                                <button
                                    onClick={() => removeParticipant(p._id)}
                                    className="btn-remove"
                                >
                                    Entfernen
                                </button>
                            </li>
                        ))
                    ) : (
                        <li className="list-empty">Bisher keine Teilnehmer*innen angemeldet.</li>
                    )}
                </ul>
                {/* Dropdown hinzufügen */}
                <div className="add-form">
                    <select
                        value={selectedParticipant}
                        onChange={(e) => setSelectedParticipant(e.target.value)}
                        className="select-input"
                    >
                        <option value="">Teilnehmer wählen</option>
                        {availableParticipants.map((p) => (
                            <option key={p._id} value={p._id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                    <button onClick={addParticipant} className="btn-add" disabled={!selectedParticipant}>
                        Hinzufügen
                    </button>
                </div>
            </div>

            <div className="detail-section">
                <h3>🏷️ Tags</h3>
                <ul className="tag-list">
                    {event.tags.length > 0 ? (
                        event.tags.map((t) => (
                            <li
                                key={t._id}
                                className="tag-item"
                                style={{ backgroundColor: t.color || "#ccc" }}
                            >
                                <span>{t.name}</span>
                                <button onClick={() => removeTag(t._id)} className="btn-remove-tag">
                                    x
                                </button>
                            </li>
                        ))
                    ) : (
                        <li className="list-empty">Keine Tags zugeordnet.</li>
                    )}
                </ul>
                <div className="add-form">
                    <select
                        value={selectedTag}
                        onChange={(e) => setSelectedTag(e.target.value)}
                        className="select-input"
                    >
                        <option value="">Tag wählen</option>
                        {availableTags.map((t) => (
                            <option key={t._id} value={t._id}>
                                {t.name}
                            </option>
                        ))}
                    </select>
                    <button onClick={addTag} className="btn-add" disabled={!selectedTag}>
                        Hinzufügen
                    </button>
                </div>
            </div>
        </div>
    );
}