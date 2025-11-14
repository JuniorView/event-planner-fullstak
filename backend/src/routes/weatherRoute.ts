import {Router , Request ,Response} from 'express';
import axios from 'axios' // http Client
import {extractCityName} from "../utils/extract_city";

const router = Router();
const API_KEY = process.env.Event_weather_key;

// Hilfsfunktion : finde den Vorhersageblock , der dem DAtum am nächsten liegt
function findNearestForecast(forecasts: any[], targetDate: Date) {
    let nearest = forecasts[0];
    let minDiff = Math.abs(new Date(forecasts[0].dt_txt).getTime() - targetDate.getTime());
    for (const fc of forecasts) {
        const diff = Math.abs(new Date(fc.dt_txt).getTime() - targetDate.getTime());
        if (diff < minDiff) {
            nearest = fc;
            minDiff = diff;
        }
    }
    return nearest;
}

type WeatherDetail = {
    description: string;
};
type ForecastItem = {
    dt_txt: string;
    main: { temp: number };
    weather: WeatherDetail[];
};

type ForecastResponse = {
    list: ForecastItem[];
};

router.get('/', async (req: Request, res: Response) => {
    const { date } = req.query;
    const fullLocation = req.query.location as string;

    const city = extractCityName(fullLocation);
    // Eingabe prüfen
    if (!city || typeof city !== 'string' || city.trim() === '') {
        return res.status(400).json({ error: 'Parameter "city" ist erforderlich.' });
    }
    if (!date || isNaN(Date.parse(date as string))) {
        return res.status(400).json({ error: 'Bitte ein gültiges Datum im Parameter "date" angeben.' });
    }
    const targetDate = new Date(date as string);

    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=de`;
        const apiRes = await axios.get<ForecastResponse>(url);
        const forecasts = apiRes.data.list; // 3‑Stunden‑Blöcke der nächsten 5 Tage
        const nearest = findNearestForecast(forecasts, targetDate);
        const result = {
            description: nearest.weather[0].description,
            temp: nearest.main.temp,
            dateTime: nearest.dt_txt,
        };
        res.json(result);
    } catch (err: any) {
        // Fehler bei falschem Ort etc. behandeln
        if (err.response && err.response.data && err.response.data.message) {
            return res.status(400).json({ error: "Weather data could not be loaded: " + err.response.data.message });
        }
        res.status(500).json({ error: '"Server error while loading weather data' });
    }
});

export default router;

