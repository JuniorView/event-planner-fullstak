import axios from "axios";

export const api = axios.create({
    baseURL: "http://localhost:5000", // echte Backend-URL
    headers: {
        'Content-Type': 'application/json', // <-- IST DIESER HEADER KORREKT?
    },
    timeout: 10000,
});
