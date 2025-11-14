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

// Initial values for new participants or as a fallback
const defaultValues: ParticipantFormValues = { name: "", email: "" };

export default function ParticipantForm() {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();

    // NEW: State to store loaded data or default values
    const [initialData, setInitialData] = useState<ParticipantFormValues | undefined>(id ? undefined : defaultValues);

    // useForm initialized with initialData
    const { register, handleSubmit, formState : {errors}} = useForm<ParticipantFormValues>({
        defaultValues: initialData
    });

    //Load event if ID exists (edit mode)
    useEffect(() => {
        if (!id) return;
        //Set loading status to 'undefined' until API call is complete
        setInitialData(undefined);

        api.get<Participant>(`/participants/${id}`).then(res => {
            setInitialData(res.data);
        }).catch(err => {
            console.error("Error loading participant:", err);
            alert("Participant data could not be loaded.");
        });
    }, [id]);

    // Lade-Anzeige, solange die Daten im Bearbeitungsmodus noch nicht geladen sind
    if (id && initialData === undefined) {
        return <p className="loading-message">Loading participant data…</p>;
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
            alert(err?.response?.data?.message ?? "\"Error while saving");
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="participant-form">
            <h2>{id ? "✏️ Edit Participant" : "✨ Create New Participant"}</h2>

            <div className="form-group">
                <label htmlFor="name">Name*</label>
                <input
                    id="name"
                    type="text"
                    {...register("name", { required: "Name is required",
                        pattern: {
                            value: /^[A-ZÄÖÜa-zäöüß]+ [A-ZÄÖÜa-zäöüß]+$/,
                            message: "Please enter first and last name separated by a space",
                        },})}
                    placeholder="First and Last Name (Max Musterman)"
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
                    {...register("email", { required: "Email is required" })}
                    placeholder="name@example.de"
                />
                {errors.email && (
                    <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.email.message}</span>
                )}
            </div>

            <div className="form-actions">
                <button type="submit" className="btn-primary">
                    {id ? "Update" : "Create"}
                </button>
                <button type="button" onClick={() => navigate("/participants")} className="btn-secondary">
                    Cancel
                </button>
            </div>
        </form>
    );
}