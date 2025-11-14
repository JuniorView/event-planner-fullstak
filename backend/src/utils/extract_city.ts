

/**
 * Extrahiert den Stadtnamen aus dem Standardformat 'Straße 12, 12345 Stadt'.
 * @param fullLocation Der vollständige Standortstring.
 * @returns Nur der Name der Stadt.
 */
export function extractCityName(fullLocation: string): string | null {
    if (!fullLocation) return null;

    // Annahme: Das Format ist IMMER '...PLZ Stadt'.
    // Wir suchen nach der letzten Komponente nach dem letzten Leerzeichen.

    // 1. Teile den String beim letzten Komma (trennt Straße/PLZ/Stadt).
    // Beispiel: "Musterstr. 10, 10111 Berlin" -> ["Musterstr. 10", " 10111 Berlin"]
    const parts = fullLocation.split(',');

    if (parts.length < 2) return null;

    // 2. Nimm den letzten Teil, trimme ihn und teile ihn nach Leerzeichen.
    // Beispiel: " 10111 Berlin" -> "10111 Berlin" -> ["10111", "Berlin"]
    const cityZipPart = parts[parts.length - 1].trim();
    const cityParts = cityZipPart.split(/\s+/);

    // 3. Der Stadtname ist das letzte Element (nach der PLZ).
    if (cityParts.length >= 2) {
        // Der letzte Teil sollte der Stadtname sein (z.B. "Berlin")
        return cityParts[cityParts.length - 1];
    }

    return null; // Konnte nicht erfolgreich parsen
}