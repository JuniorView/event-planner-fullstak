// src/utils/checkInput.ts
export function escapeHtml(input: string): string {
    return input
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Checks and sanitizes an event title
export function validateTitle(input: string): string {
    if (!input || input.trim() === "") {
        throw new Error("Title is a required field.");
    }
    if (input.length > 200) {
        throw new Error("Title must not exceed 200 characters.");
    }
    return escapeHtml(input.trim());
}

// Checks a valid ISO date
export function validateDate(input: string): Date {
    const date = new Date(input);
    if (!input || input.trim() === "") {
        throw new Error("Invalid date.");
    }
    if (isNaN(date.getTime())) {
        throw new Error("Invalid date.");
    }
    return date;
}

// Checks location in format: Street 12, 12345 City
export function validateLocation(input: string): string {
    const trimmed = input.trim();
    // This pattern validation remains complex due to Unicode characters for German streets/cities
    const pattern = /^[\p{L}\d\s.'-]+ \d{1,4}, \d{5} [\p{L}\s.'-]+$/u;
    if (!pattern.test(trimmed)) {
        throw new Error("Location must be in the format 'Street 12, 12345 City'.");
    }
    return escapeHtml(trimmed);
}

// Validates optional image
export function validateImage(input?: string): string {
    if (!input) return "";

    const trimmed = input.trim();

    // HTTP/HTTPS-URL – Dateiendung optional (für Bing, Google, CDN-Links)
    const urlPattern = /^https?:\/\/[^\s]+(\.(jpg|jpeg|png|gif))?(\?.*)?$/i;

    // Lokale Pfade (Windows oder Unix) – hier bleibt Endung Pflicht
    const localPattern = /^([a-zA-Z]:\\|\.\/|\/).+\.(jpg|jpeg|png|gif)$/i;

    if (!urlPattern.test(trimmed) && !localPattern.test(trimmed)) {
        throw new Error("Image must be a valid image path or URL.");
    }

    return escapeHtml(trimmed);
}

// Validates tag name
export function validateTagName(input: string): string {
    if (!input || input.trim() === "") {
        throw new Error("Tag name is required.");
    }
    if (input.length > 50) {
        throw new Error("Tag name must not exceed 50 characters.");
    }
    return escapeHtml(input.trim());
}

// Checks color code (#RRGGBB)
// Checks color code (#RRGGBB) or a color name string
// Liste der in CSS standardmäßig definierten Farbnamen (die sichersten zur Verwendung)
const VALID_COLOR_NAMES = [
    "red", "blue", "green", "yellow", "purple", "orange", "pink", "brown", "gray", "black", "white",
    "cyan", "magenta", "lime", "maroon", "navy", "olive", "teal", // Weitere gängige Namen
];

export function validateTagColor(input: string): string {
    const trimmed = input.trim();

    if (trimmed === "") {
        throw new Error("Color is required.");
    }

    // Für die Prüfung wird der String in Kleinbuchstaben konvertiert
    const lowerTrimmed = trimmed.toLowerCase();

    // 1. Check if it is a valid Hex code
    const isHexCode = /^#[0-9A-Fa-f]{6}$/.test(trimmed);

    // 2. Check if it is a valid, known CSS color name
    const isKnownColorName = VALID_COLOR_NAMES.includes(lowerTrimmed);

    // NEU: Nur akzeptieren, wenn es ein Hex-Code ODER ein bekannter Name ist
    if (!isHexCode && !isKnownColorName) {
        throw new Error("Color must be a valid hexadecimal code (e.g., #FF0000) or a recognized color name (e.g., red, blue).");
    }

    // Wenn es ein Hex-Code ist, returnen wir den ursprünglichen, getrimmten String
    if (isHexCode) {
        return trimmed;
    }

    // Wenn es ein Farbname ist, returnen wir ihn in Kleinbuchstaben (für Konsistenz)
    return lowerTrimmed;
}

// Participant: Validates name
export function validateParticipantName(input: string): string {
    if (!input || input.trim() === "") {
        throw new Error("Name is a required field.");
    }
    if (input.length > 100) {
        throw new Error("Name must not exceed 100 characters.");
    }
    return escapeHtml(input.trim());
}

// Participant: Validates email
export function validateEmail(input: string): string {
    const trimmed = input.trim();
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!pattern.test(trimmed)) {
        throw new Error("Invalid email address.");
    }
    return escapeHtml(trimmed.toLowerCase());
}