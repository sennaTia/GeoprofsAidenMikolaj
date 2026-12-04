export function validateAbsence(date, note) {
    if (!date) {
        return 'Datum is verplicht';
    }

    if (note && note.length > 255) {
        return 'Opmerking mag maximaal 255 tekens bevatten';
    }

    return 'Geldig';
}