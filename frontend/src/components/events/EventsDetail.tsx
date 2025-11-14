import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import type { EventItem, Participant, Tag } from "../../types";
import "./EventsDetail.css"
import { getWeather} from "../../services/api";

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

    const [weather , setWeather] = useState<{description: string; temp: number; dateTime: string } | null>(null);
    const [loadingWeather, setLoadingWeather] = useState(false);
    const [errorWeather, setErrorWeather] = useState<string |null>(null);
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
                setError(e?.message || "Error while Loading data");
            } finally {
                setLoading(false);
            }
        }

        fetchEventAndDropdownData();
    }, [id]);

    // 2. ABHÄNGIGER HOOK: Lädt Wetterdaten (wird nur ausgeführt, wenn 'event' aktualisiert wird)
    useEffect(() => {
        // Führe nur aus, wenn das Event geladen wurde UND die benötigten Felder existieren
        if (event && event.location && event.date) {

            // **WICHTIGER TYP-HINWEIS:** Die Funktion validateDate aus checkInput.ts gibt ein Date-Objekt zurück.
            // Wenn Ihr Event-State ein Date-Objekt speichert, aber getWeather einen String erwartet,
            // müssen Sie das Format hier auf der Clientseite konvertieren (z.B. zu ISO-String).
            const dateString = event.date.split('T')[0]; // Nimmt an, event.date ist ein ISO-String (z.B. 2025-11-20T...)

            setLoadingWeather(true);

            // Aufruf des externen Service mit den Daten des geladenen Events
            getWeather(event.location, dateString)
                .then(data => {
                    setWeather(data);
                    setErrorWeather(null);
                })
                .catch(err => {
                    setErrorWeather(err?.response?.data?.error || 'Wetter konnte nicht geladen werden.');
                    setWeather(null);
                })
                .finally(() => setLoadingWeather(false));
        }

        // Abhängigkeit: Wird ausgeführt, sobald der 'event' State im ersten Hook gesetzt wurde
    }, [event]);

    // Teilnehmer zuordnen
    async function addParticipant() {
        if (!id || !selectedParticipant) return;
        try {
            await api.patch(`/events/${id}/addParticipant/${selectedParticipant}`);
            await refetchEvent(); // Event-Daten aktualisieren
            setSelectedParticipant("");
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Error adding participant");
        }
    }

    // Teilnehmer entfernen
    async function removeParticipant(partId: string) {
        if (!id) return;
        try {
            await api.patch(`/events/${id}/removeParticipant/${partId}`);
            await refetchEvent();
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Error deleting participant");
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
            alert(e?.response?.data?.message ?? "Error adding tag");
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
            alert(e?.response?.data?.message ?? "Error deleting tag");
        }
    }

    //Delete Event
    async function deleteEvent(eventId: string) {
        // Sicherheitsabfrage: Das Event ist eventuell mit Teilnehmern verknüpft
        if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
            return;
        }

        try {
            await api.delete(`/events/${eventId}`);

            // Nach erfolgreichem Löschen zur Event-Liste navigieren
            // Wir verwenden state: { reload: ... } um die Liste zum Neuladen zu zwingen
            navigate("/events", { state: { reload: Date.now() } });
        } catch (e: any) {
            // Fehlermeldung anzeigen
            alert(e?.response?.data?.message ?? "Error deleting event.");
        }
    }

    if (loading) return <p className="loading-message">Loading Event...</p>;
    if (error || !event) return <p className="error-message">{error || "Event not found"}</p>;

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
                        ✏️ Edit
                    </button>
                    <button
                        onClick={() => deleteEvent(event._id)}
                        className="btn-delete" // Angenommene CSS-Klasse für Lösch-Buttons
                    >
                        🗑️ Delete
                    </button>
                    <button
                        onClick={() => navigate("/events")}
                        className="btn-secondary"
                    >
                        Back to List
                    </button>
                </div>
            </div>

            <div className="detail-content">
                <div className="detail-info">
                    <p className="detail-item">
                        <strong>📍 Location:</strong> {event.location || "Location unknown"}
                    </p>
                    <p className="detail-item">
                        <strong>🗓️ Date:</strong> {new Date(event.date).toLocaleString("de-DE")}
                    </p>
                    <p className="detail-description">
                        <strong>📜 Description:</strong> {event.description || "No description available yet."}
                    </p>
                    {/* NEU: HIER IST DIE BESTE STELLE FÜR DEN WETTER-BLOCK */}
                    <div>
                        {loadingWeather && <p>Lade Wetter …</p>}
                        {errorWeather && <p className="error-message">{errorWeather}</p>}
                        {weather && (
                            <div className="weather-box">
                                <h4>Wetter am {new Date(event.date).toLocaleDateString('de-DE')}</h4>
                                <p>{weather.description}, {weather.temp.toFixed(1)} °C</p>
                            </div>
                        )}
                    </div>
                    {/* ENDE DES WETTER-BLOCKS */}
                </div>
                {event.image && (
                    <div className="detail-image-wrapper">
                        <img src={event.image} alt={`Bild für ${event.title}`} className="detail-image" />
                    </div>
                )}
            </div>

            <div className="detail-section">
                <h3>👥 Participants</h3>
                <ul className="participant-list">
                    {event.participants.length > 0 ? (
                        event.participants.map((p) => (
                            <li key={p._id} className="participant-item">
                                <span>{p.name} ({p.email})</span>
                                <button
                                    onClick={() => removeParticipant(p._id)}
                                    className="btn-remove"
                                >
                                    Remove
                                </button>
                            </li>
                        ))
                    ) : (
                        <li className="list-empty">No participants registered yet.</li>
                    )}
                </ul>
                {/* Dropdown hinzufügen */}
                <div className="add-form">
                    <select
                        value={selectedParticipant}
                        onChange={(e) => setSelectedParticipant(e.target.value)}
                        className="select-input"
                    >
                        <option value="">choose participant</option>
                        {availableParticipants.map((p) => (
                            <option key={p._id} value={p._id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                    <button onClick={addParticipant} className="btn-add" disabled={!selectedParticipant}>
                        Add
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
                        <li className="list-empty">No tags assigned</li>
                    )}
                </ul>
                <div className="add-form">
                    <select
                        value={selectedTag}
                        onChange={(e) => setSelectedTag(e.target.value)}
                        className="select-input"
                    >
                        <option value="">Choose Tag</option>
                        {availableTags.map((t) => (
                            <option key={t._id} value={t._id}>
                                {t.name}
                            </option>
                        ))}
                    </select>
                    <button onClick={addTag} className="btn-add" disabled={!selectedTag}>
                        Add
                    </button>
                </div>
            </div>
        </div>
    );
}