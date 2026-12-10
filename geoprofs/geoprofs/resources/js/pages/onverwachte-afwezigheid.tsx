import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { validateAbsence } from '../utils/absence-validation.mjs';

export default function OnverwachteAfwezigheid() {
    const { data, setData, post, processing, errors } = useForm({
    absence_date: '',
    note: '',
});

const [validationError, setValidationError] = useState('');

function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = validateAbsence(data.absence_date, data.note);

    if (result !== 'Geldig') {
        setValidationError(result);
        return;
    }

    setValidationError('');
    post('/onverwachte-afwezigheid');
}

    return (
        <AppLayout breadcrumbs={[
            {
                title: 'Onverwachte afwezigheid',
                href: '/onverwachte-afwezigheid',
            },
        ]}>
            <Head title="Onverwachte afwezigheid melden" />

            <div className="p-4 md:p-6">
                <div className="unexpected-absence-container">
                    <h1 className="text-2xl font-semibold">
                        Onverwachte afwezigheid melden
                    </h1>

                    <p className="unexpected-absence-description">
                        Geef hieronder door wanneer je onverwacht afwezig bent.
                    </p>

                    <form onSubmit={handleSubmit} className="unexpected-absence-form">
                        <div className="unexpected-absence-field">
                            <label htmlFor="absence_date">
                                Datum van afwezigheid
                            </label>

                            <input
                                id="absence_date"
                                type="date"
                                required
                                value={data.absence_date}
                                onChange={(e) => setData('absence_date', e.target.value)}
                            />

                            {errors.absence_date && (
                                <p className="unexpected-absence-error">
                                    {errors.absence_date}
                                </p>
                            )}
                        </div>

                        <div className="unexpected-absence-field">
                            <label htmlFor="note">
                                Toelichting (optioneel)
                            </label>

                            <textarea
                                id="note"
                                rows={4}
                                maxLength={255}
                                value={data.note}
                                onChange={(e) => setData('note', e.target.value)}
                            />

                            <p className="unexpected-absence-hint">
                                Vermeld geen medische of gevoelige persoonlijke informatie.
                            </p>

                            {errors.note && (
                                <p className="unexpected-absence-error">
                                    {errors.note}
                                </p>
                            )}
                        </div>
{validationError && (
    <p className="unexpected-absence-error">
        {validationError}
    </p>
)}
                        <button
                            type="submit"
                            disabled={processing}
                            className="unexpected-absence-button"
                        >
                            {processing ? 'Bezig met verzenden...' : 'Afwezigheid melden'}
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
