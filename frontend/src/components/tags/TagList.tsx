import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import type { Tag } from "../../types";
import "./TagList.css"
// Funktion zur Bestimmung einer hellen oder dunklen Textfarbe basierend auf der Hintergrundfarbe
function getContrastColor(hexcolor: string): string {
    // Entferne #, falls vorhanden
    const color = hexcolor.slice(1);
    // Konvertiere RGB-Werte (0-255)
    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);
    // Berechne Luminanz (YIQ-Methode)
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    // Gib Schwarz für helle Farben (Luminanz > 128) und Weiß für dunkle Farben zurück
    return (yiq >= 128) ? '#000000' : '#ffffff';
}

export default function TagList() {
    const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api.get<Tag[]>("/tags")
            .then(res => setTags(res.data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    async function onDelete(id: string) {
        if (!confirm("Diesen Tag wirklich löschen? Dadurch wird der Tag auch von allen Events entfernt.")) return;

        try {
            await api.delete(`/tags/${id}`);
            setTags(tags.filter(t => t._id !== id));
        } catch (e: any) {
            alert(e?.response?.data?.message ?? "Fehler beim Löschen des Tags.");
        }
    }

    if (loading) return <p className="loading-message">Lade Tags…</p>;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="tag-list-container">
            <div className="list-header">
                <h1>🏷️ Alle Event-Tags</h1>
                <Link to="/tags/new" className="btn-primary">
                    + Neuer Tag
                </Link>
            </div>

            {tags.length === 0 ? (
                <p className="no-events-message">Noch keine Tags erstellt.</p>
            ) : (
                <ul className="tag-list">
                    {tags.map(tag => (
                        <li key={tag._id} className="tag-list-item">
                            <span
                                className="tag-color-preview"
                                style={{
                                    backgroundColor: tag.color || '#cccccc', // Fallback Farbe
                                    color: getContrastColor(tag.color || '#cccccc')
                                }}
                            >
                              {tag.name}
                            </span>

                            <div className="tag-actions">
                                <Link to={`/tags/edit/${tag._id}`} className="btn-link">
                                    Bearbeiten
                                </Link>
                                <button onClick={() => onDelete(tag._id)} className="btn-delete">
                                    Löschen
                                </button>
                                <Link to={`/tags/${tag._id}/events`} className="btn-link">
                                    Events anzeigen
                                </Link>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}