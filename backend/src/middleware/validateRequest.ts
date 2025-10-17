import { Request, Response, NextFunction } from 'express';
import {validationResult} from 'express-validator';

export function validateRequest(req: Request, res: Response, next: NextFunction) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: "Validation failed",
            errors : errors.array().map(err => ({
                message: err.msg,
            }))
        })
    }
    next();
}

//Diese Middleware prüft, ob vorherige Validierungen fehlgeschlagen sind, und stoppt die Anfrage mit 400 Bad Request, wenn nötig.