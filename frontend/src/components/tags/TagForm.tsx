import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../services/api";
import type { Tag } from "../../types";
import "./TagForm.css"

type TagFormValues = {
    name: string;
    color: string;
};

// Startwerte für neue Tags oder als Fallback.
// Standardmäßig eine Farbe setzen, damit der Color-Input nicht leer ist.
const defaultValues: TagFormValues = { name: "", color: "" };

export default function TagForm() {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();

    // State, um geladene Daten oder Standardwerte zu speichern
    const [initialData, setInitialData] = useState<TagFormValues | undefined>(id ? undefined : defaultValues);

    // useForm initialisiert mit initialData
    const { register, handleSubmit, formState :{errors} } = useForm<TagFormValues>({
        defaultValues: initialData
    });

    useEffect(() => {
        if (!id) return;

        setInitialData(undefined);

        api.get<Tag>(`/tags/${id}`).then(res => {
            // Sicherstellen, dass die geladene Farbe vorhanden ist, sonst Fallback
            const loadedData = {
                name: res.data.name,
                color: res.data.color || defaultValues.color
            };
            setInitialData(loadedData);
        }).catch(err => {
            console.error("Fehler beim Laden des Tags:", err);
            alert("Tag konnte nicht geladen werden.");
        });
    }, [id]);

    // Lade-Anzeige, solange die Daten im Bearbeitungsmodus noch nicht geladen sind
    if (id && initialData === undefined) {
        return <p className="loading-message">Lade Tags…</p>;
    }

    async function onSubmit(data: TagFormValues) {
        try {
            if (id) {
                await api.put(`/tags/${id}`, data);
            } else {
                await api.post("/tags", data);
            }
            navigate("/tags");
        } catch (err: any) {
            alert(err?.response?.data?.message ?? "Fehler beim Speichern");
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="tag-form">
            <h2>{id ? "✏️ Edit Tag " : "✨ Create new Tag"}</h2>

            <div className="form-group">
                <label htmlFor="name">Name*</label>
                <input
                    id="name"
                    type="text"
                    {...register("name", { required: "Name is required" })}
                    placeholder="z.B. Sport, Musik, Outdoor"
                />
                {errors.name && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.name.message}</span>
                )}
            </div>

            <div className="form-group tag-color-group">
                <label htmlFor="color">Farbe*</label>
                <div className="color-input-wrapper">
                    {/* Input vom Typ "color" für die Farbauswahl */}
                    <input
                        type="color"
                        title="choose a color and copy the HEX-Code"
                        {...register("color", { required: true })}
                        className="color-input-picker"
                    />
                    {/* Text-Input für manuelle Eingabe / Anzeige */}
                    <input
                        id="color"
                        type="text"
                        {...register("color", { required: "Color is required" })}
                        placeholder="#ff9900 oder red"
                        className="color-input-text"
                    />
                    {errors.color && (
                        <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.color.message}</span>
                    )}
                </div>
            </div>

            <div className="form-actions">
                <button type="submit" className="btn-primary">
                    {id ? "Edit" : "Create"}
                </button>
                <button type="button" onClick={() => navigate("/tags")} className="btn-secondary">
                    Cancel
                </button>
            </div>
        </form>
    );
}
