import { useEffect , useState} from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../services/api";
import type { EventItem } from "../../types";
import './EventForm.css'

type FormValues = {
    title: string;
    description?: string;
    location: string;
    date: string; // wird als yyyy-mm-dd geliefert
    image?: string;
};
// Startwerte für neue Teilnehmer oder als Fallback
const defaultValues: FormValues = {
    title: "",
    description: "",
    location: "",
    date: "",
    image: "",
}

export default function EventForm() {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();

    // NEU: State, um geladene Daten oder Standardwerte zu speichern
    const [initialData, setInitialData] = useState<FormValues | undefined>(id ? undefined : defaultValues);

    // Verwendung von initialData als defaultValues (wird aktualisiert, wenn initialData sich ändert)
    const { register, handleSubmit , formState : {errors}} = useForm<FormValues>({
        defaultValues: initialData,
        // Hinzufügen von reValidateMode, um die UX beim Editieren zu verbessern, falls nötig
    });

    // Wenn Edit: Event laden und Form füllen
    useEffect(() => {
        if (!id) return;

        // Lade-Status auf 'undefined' setzen, bis API-Aufruf abgeschlossen ist
        setInitialData(undefined);

        api.get<EventItem>(`/events/${id}`).then((res) => {
            const e = res.data;
            // Datum konvertieren: ISO-String (z.B. 2024-01-01T00:00:00.000Z) zu YYYY-MM-DD
            const isoDate = e.date ? new Date(e.date).toISOString().slice(0, 10) : "";

            setInitialData({
                title: e.title,
                description: e.description ?? "",
                location: e.location,
                image: e.image ?? "",
                date: isoDate,
            });
        });
    }, [id]); // 'reset' wird hinzugefügt, da es von useForm stammt

    // Lade-Anzeige, solange die Daten im Bearbeitungsmodus noch nicht geladen sind
    if (id && initialData === undefined) {
        return <p className="loading-message">Lade Event-Daten…</p>;
    }

    async function onSubmit(data: FormValues) {

// Datum in ISO wandeln

        const payload = { ...data, date: new Date(data.date).toISOString() };

        // Datum in ISO wandeln, damit es die API korrekt verarbeitet
        //const payload = { ...data, date: new Date(data.date).toISOString() };

        try {
            if (id) {
                await api.put(`/events/${id}`, payload);
            } else {
                await api.post("/events", payload);
            }
            navigate("/events"); // Zurück zur Event-Liste
        } catch (e: any) {
            // Verbesserte Fehlerbehandlung
            const errorMessage = e?.response?.data?.message ?? "Ein unerwarteter Fehler ist beim Speichern aufgetreten.";
            alert(errorMessage);
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="event-form">
            <h2>{id ? "✏️ Event bearbeiten" : "✨ Neues Event erstellen"}</h2>

            <div className="form-group">
                <label htmlFor="title">Titel*</label>
                <input
                    id="title"
                    type="text"
                    {...register("title", { required: "Titel ist erfordelich"})}
                    placeholder="Name der Veranstaltung"
                />
                {errors.title && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.title.message}</span>
                )}

            </div>

            <div className="form-group">
                <label htmlFor="description">Beschreibung</label>
                <textarea
                    id="description"
                    {...register("description")}
                    rows={4}
                    placeholder="Kurze Beschreibung des Events"
                />
            </div>

            <div className="form-group">
                <label htmlFor="location">Ort*</label>
                <input
                    id="location"
                    type="text"
                    {...register("location",{ required:true,
                        pattern: { value: /^[\p{L}\d\s.'-]+ \d{1,4}, \d{5} [\p{L}\s.'-]+$/u,message: "Ungültige Adresse"}})}
                    placeholder="Straße 12, 12345 Stadt"
                />
                {errors.location && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.location.message}</span>
                )}
            </div>

            <div className="form-group">
                <label htmlFor="date">Datum*</label>
                <input
                    id="date"
                    type="date"
                    {...register("date", { required: "Date ist erfordelich" })}
                />
                {errors.date && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.date.message}</span>
                )}
            </div>

            <div className="form-group">
                <label htmlFor="image">Bild-URL</label>
                <input
                    id="image"
                    type="url"
                    {...register("image")}
                    placeholder="https://bild-url.com/event.jpg"
                />
                {errors.image && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.image.message}</span>
                )}
            </div>

            <div className="form-actions">
                <button type="submit" className="btn-primary">
                    {id ? "Event aktualisieren" : "Event erstellen"}
                </button>
                <button type="button" onClick={() => navigate("/events")} className="btn-secondary">
                    Abbrechen
                </button>
            </div>
        </form>
    );
}