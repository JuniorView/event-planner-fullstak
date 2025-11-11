import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../services/api";
import type { Participant } from "../../types";
import "./ParticipantForm.css"

type ParticipantFormValues = {
    name: string;
    email: string;
};

// Startwerte für neue Teilnehmer oder als Fallback
const defaultValues: ParticipantFormValues = { name: "", email: "" };

export default function ParticipantForm() {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();

    // NEU: State, um geladene Daten oder Standardwerte zu speichern
    const [initialData, setInitialData] = useState<ParticipantFormValues | undefined>(id ? undefined : defaultValues);

    // useForm initialisiert mit initialData
    const { register, handleSubmit, formState : {errors}} = useForm<ParticipantFormValues>({
        defaultValues: initialData
    });

    // Event laden, wenn ID vorhanden (Bearbeitungsmodus)
    useEffect(() => {
        if (!id) return;
        // Lade-Status auf 'undefined' setzen, bis API-Aufruf abgeschlossen ist
        setInitialData(undefined);

        api.get<Participant>(`/participants/${id}`).then(res => {
            setInitialData(res.data);
        }).catch(err => {
            console.error("Fehler beim Laden des Participants:", err);
            alert("Teilnehmerdaten konnten nicht geladen werden.");
        });
    }, [id]);

    // Lade-Anzeige, solange die Daten im Bearbeitungsmodus noch nicht geladen sind
    if (id && initialData === undefined) {
        return <p className="loading-message">Lade Teilnehmerdaten…</p>;
    }

    async function onSubmit(data: ParticipantFormValues) {
        try {
            if (id) {
                await api.put(`/participants/${id}`, data);
            } else {
                await api.post("/participants", data);
            }
            // Navigieren und State setzen, um die Liste zum Neuladen zu zwingen
            navigate("/participants", { state: { reload: Date.now() } });
        } catch (err: any) {
            alert(err?.response?.data?.message ?? "Fehler beim Speichern");
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="participant-form">
            <h2>{id ? "✏️ Teilnehmer*in bearbeiten" : "✨ Neue*n Teilnehmer*in erstellen"}</h2>

            <div className="form-group">
                <label htmlFor="name">Name*</label>
                <input
                    id="name"
                    type="text"
                    {...register("name", { required: true })}
                    placeholder="Vor- und Nachname"
                />
                {errors.name && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.name.message}</span>
                )}
            </div>

            <div className="form-group">
                <label htmlFor="email">Email*</label>
                <input
                    id="email"
                    type="email"
                    {...register("email", { required: true })}
                    placeholder="name@beispiel.de"
                />
                {errors.email && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.email.message}</span>
                )}
            </div>

            <div className="form-actions">
                <button type="submit" className="btn-primary">
                    {id ? "Aktualisieren" : "Erstellen"}
                </button>
                <button type="button" onClick={() => navigate("/participants")} className="btn-secondary">
                    Abbrechen
                </button>
            </div>
        </form>
    );
}