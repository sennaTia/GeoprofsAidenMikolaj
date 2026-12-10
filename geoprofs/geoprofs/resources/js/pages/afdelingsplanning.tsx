import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Afdelingsplanning',
        href: '/afdelingsplanning',
    },
];

interface PlanningItem {
    id: string;
    medewerker: string;
    type: string;
    start_date: string;
    end_date: string;
    reden: string | null;
}

interface Props {
    datum: string;
    totaalMedewerkers: number;
    aantalAfwezig: number;
    afwezigheidspercentage: number;
    planning: PlanningItem[];
}

function formatDatum(datum: string) {
    return datum.split('-').reverse().join('-');
}

export default function Afdelingsplanning({
    datum,
    totaalMedewerkers,
    aantalAfwezig,
    afwezigheidspercentage,
    planning,
}: Props) {
    const [gekozenDatum, setGekozenDatum] = useState(datum);

    function veranderDatum() {
        router.get(
            '/afdelingsplanning',
            { datum: gekozenDatum },
            { preserveScroll: true }
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Afdelingsplanning" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Verlofplanning per afdeling
                        </h1>

                        <p className="mt-2 text-sm text-muted-foreground">
                            Bekijk het verlof en de onverwachte afwezigheid
                            van medewerkers binnen jouw afdeling.
                        </p>
                    </div>

                    <Button asChild variant="outline">
                        <Link href="/dashboard">
                            Terug naar dashboard
                        </Link>
                    </Button>
                </div>

                <Card className="p-5">
                    <h2 className="font-semibold">
                        Selecteer een datum
                    </h2>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <input
                            type="date"
                            value={gekozenDatum}
                            onChange={(e) => setGekozenDatum(e.target.value)}
                            className="rounded-lg border bg-background px-3 py-2 text-sm"
                        />

                        <Button
                            onClick={veranderDatum}
                            disabled={!gekozenDatum}
                        >
                            Bekijk planning
                        </Button>
                    </div>
                </Card>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="p-5">
                        <p className="text-sm text-muted-foreground">
                            Totaal medewerkers
                        </p>

                        <p className="mt-2 text-3xl font-bold">
                            {totaalMedewerkers}
                        </p>
                    </Card>

                    <Card className="p-5">
                        <p className="text-sm text-muted-foreground">
                            Afwezig op {formatDatum(datum)}
                        </p>

                        <p className="mt-2 text-3xl font-bold">
                            {aantalAfwezig}
                        </p>
                    </Card>

                    <Card className="p-5">
                        <p className="text-sm text-muted-foreground">
                            Afwezigheidspercentage
                        </p>

                        <p className="mt-2 text-3xl font-bold text-orange-500">
                            {afwezigheidspercentage}%
                        </p>
                    </Card>
                </div>

                <Card className="p-5">
                    <h2 className="text-lg font-semibold">
                        Overzicht afwezigheid
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Alle geregistreerde goedgekeurde verlofperiodes en
                        onverwachte afwezigheidsmeldingen van jouw afdeling.
                    </p>

                    {planning.length === 0 ? (
                        <p className="mt-4 text-sm text-muted-foreground">
                            Er zijn nog geen afwezigheden geregistreerd.
                        </p>
                    ) : (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs uppercase text-muted-foreground">
                                        <th className="py-3 pr-4">
                                            Medewerker
                                        </th>

                                        <th className="py-3 pr-4">
                                            Type
                                        </th>

                                        <th className="py-3 pr-4">
                                            Van
                                        </th>

                                        <th className="py-3 pr-4">
                                            Tot
                                        </th>

                                        <th className="py-3">
                                            Toelichting
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {planning.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b last:border-0"
                                        >
                                            <td className="py-3 pr-4 font-medium">
                                                {item.medewerker}
                                            </td>

                                            <td className="py-3 pr-4">
                                                <span
                                                    className={`rounded-md px-2 py-1 text-xs font-medium ${
                                                        item.type === 'Verlof'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : 'bg-orange-100 text-orange-700'
                                                    }`}
                                                >
                                                    {item.type}
                                                </span>
                                            </td>

                                            <td className="py-3 pr-4 whitespace-nowrap">
                                                {formatDatum(item.start_date)}
                                            </td>

                                            <td className="py-3 pr-4 whitespace-nowrap">
                                                {formatDatum(item.end_date)}
                                            </td>

                                            <td className="py-3 text-muted-foreground">
                                                {item.reden || 'Geen toelichting'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}