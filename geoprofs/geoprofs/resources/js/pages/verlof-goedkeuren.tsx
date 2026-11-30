import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Verlof goedkeuren',
        href: '/verlof-goedkeuren',
    },
];

interface Medewerker {
    id?: number;
    name?: string;
    naam?: string;
}

interface TeamAanvraag {
    id: number;
    user_id?: number;
    start_date: string;
    end_date: string;
    reason: string | null;
    status: 'in_behandeling' | 'goedgekeurd' | 'afgewezen';
    days_requested: number;
    user?: Medewerker;
    medewerker?: Medewerker;
}

interface VerlofGoedkeurenProps {
    aanvragen?: TeamAanvraag[];
}

interface AuthUser {
    role?: string;
    rol?: string;
    is_manager?: boolean;
}

interface PagePropsWithAuth {
    [key: string]: unknown;
    auth?: {
        user?: AuthUser | null;
    };
}

const statusLabels: Record<TeamAanvraag['status'], string> = {
    in_behandeling: 'In afwachting',
    goedgekeurd: 'Goedgekeurd',
    afgewezen: 'Afgewezen',
};

function datum(waarde: string) {
    return new Date(waarde).toLocaleDateString('nl-NL', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function dagen(aantal: number) {
    return `${aantal.toLocaleString('nl-NL')} ${aantal > 0 && aantal < 2 ? 'dag' : 'dagen'}`;
}

function medewerkerNaam(aanvraag: TeamAanvraag) {
    return aanvraag.user?.name ?? aanvraag.medewerker?.naam ?? aanvraag.medewerker?.name ?? `Medewerker #${aanvraag.user_id ?? aanvraag.id}`;
}

function medewerkerKey(aanvraag: TeamAanvraag) {
    const id = aanvraag.user?.id ?? aanvraag.user_id;
    return id !== undefined ? `id:${id}` : `naam:${medewerkerNaam(aanvraag)}`;
}

export default function VerlofGoedkeuren({ aanvragen = [] }: VerlofGoedkeurenProps) {
    const { props } = usePage<PagePropsWithAuth>();
    const user = props.auth?.user;
    const rolWaarde = (user?.role ?? user?.rol ?? '').toLowerCase();
    const isManager = Boolean(user?.is_manager) || rolWaarde.includes('manager');

    const [geselecteerdeMedewerker, setGeselecteerdeMedewerker] = useState<string>('');
    const [geselecteerdeAanvraagId, setGeselecteerdeAanvraagId] = useState<number | null>(null);
    const [opmerking, setOpmerking] = useState<string>('');

    const openstaandeAanvragen = useMemo(() => aanvragen.filter((a) => a.status === 'in_behandeling'), [aanvragen]);

    const medewerkers = useMemo(() => {
        const map = new Map<string, { key: string; naam: string; aantal: number }>();

        for (const aanvraag of openstaandeAanvragen) {
            const key = medewerkerKey(aanvraag);
            const bestaand = map.get(key);
            if (bestaand) {
                bestaand.aantal += 1;
            } else {
                map.set(key, {
                    key,
                    naam: medewerkerNaam(aanvraag),
                    aantal: 1,
                });
            }
        }

        return Array.from(map.values());
    }, [openstaandeAanvragen]);

    const aanvragenVanMedewerker = useMemo(() => {
        if (!geselecteerdeMedewerker) return [];
        return openstaandeAanvragen.filter((a) => medewerkerKey(a) === geselecteerdeMedewerker);
    }, [openstaandeAanvragen, geselecteerdeMedewerker]);

    const gekozenAanvraag = useMemo(() => {
        return aanvragenVanMedewerker.find((a) => a.id === geselecteerdeAanvraagId) ?? null;
    }, [aanvragenVanMedewerker, geselecteerdeAanvraagId]);

    useEffect(() => {
        if (medewerkers.length === 0) {
            setGeselecteerdeMedewerker('');
            setGeselecteerdeAanvraagId(null);
            return;
        }

        if (!medewerkers.some((m) => m.key === geselecteerdeMedewerker)) {
            setGeselecteerdeMedewerker(medewerkers[0].key);
        }
    }, [medewerkers, geselecteerdeMedewerker]);

    useEffect(() => {
        if (aanvragenVanMedewerker.length === 0) {
            setGeselecteerdeAanvraagId(null);
            return;
        }

        if (!aanvragenVanMedewerker.some((a) => a.id === geselecteerdeAanvraagId)) {
            setGeselecteerdeAanvraagId(aanvragenVanMedewerker[0].id);
        }
    }, [aanvragenVanMedewerker, geselecteerdeAanvraagId]);

    function goedkeuren(id: number) {
        router.post(
            `/verlofaanvragen/${id}/goedkeuren`,
            opmerking.trim() ? { opmerking: opmerking.trim() } : {},
            {
                preserveScroll: true,
                onSuccess: () => setOpmerking(''),
            },
        );
    }

    function afwijzen(id: number) {
        router.post(
            `/verlofaanvragen/${id}/afwijzen`,
            opmerking.trim() ? { opmerking: opmerking.trim() } : {},
            {
                preserveScroll: true,
                onSuccess: () => setOpmerking(''),
            },
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Verlof goedkeuren" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <p className="text-xs font-semibold tracking-wide text-blue-600 uppercase">Managerportaal</p>
                    <h1 className="text-2xl">Verlof goedkeuren</h1>
                    <p className="text-muted-foreground text-sm">Kies eerst een medewerker, selecteer een aanvraag en beslis wat je ermee wilt doen.</p>
                </div>

                {!isManager ? (
                    <Card className="p-5">
                        <p className="text-muted-foreground text-sm">Alleen een manager kan verlofaanvragen goedkeuren.</p>
                    </Card>
                ) : openstaandeAanvragen.length === 0 ? (
                    <Card className="p-5">
                        <p className="text-muted-foreground text-sm">Er zijn momenteel geen openstaande verlofaanvragen om goed te keuren.</p>
                    </Card>
                ) : (
                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card className="p-5">
                            <h2 className="font-semibold">1. Kies medewerker</h2>
                            <div className="mt-3 flex flex-col gap-2">
                                {medewerkers.map((medewerker) => {
                                    const actief = medewerker.key === geselecteerdeMedewerker;
                                    return (
                                        <button
                                            key={medewerker.key}
                                            type="button"
                                            onClick={() => {
                                                setGeselecteerdeMedewerker(medewerker.key);
                                                setOpmerking('');
                                            }}
                                            className={`flex items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm transition ${
                                                actief ? 'border-blue-600 bg-blue-50 font-medium text-blue-950' : 'hover:bg-accent'
                                            }`}
                                        >
                                            <span>{medewerker.naam}</span>
                                            <span className="text-muted-foreground text-xs">
                                                {medewerker.aantal} {medewerker.aantal === 1 ? 'aanvraag' : 'aanvragen'}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </Card>

                        <Card className="p-5">
                            <h2 className="font-semibold">2. Kies aanvraag</h2>
                            <div className="mt-3 flex flex-col gap-2">
                                {aanvragenVanMedewerker.map((aanvraag) => {
                                    const actief = aanvraag.id === gekozenAanvraag?.id;
                                    return (
                                        <button
                                            key={aanvraag.id}
                                            type="button"
                                            onClick={() => {
                                                setGeselecteerdeAanvraagId(aanvraag.id);
                                                setOpmerking('');
                                            }}
                                            className={`rounded-md border p-3 text-left text-sm transition ${
                                                actief ? 'border-blue-600 bg-blue-50' : 'hover:bg-accent'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2 font-medium">
                                                <span>
                                                    {datum(aanvraag.start_date)} – {datum(aanvraag.end_date)}
                                                </span>
                                                <span className="text-xs">{dagen(aanvraag.days_requested)}</span>
                                            </div>
                                            <p className="text-muted-foreground mt-1 line-clamp-1 text-xs">
                                                Reden: {aanvraag.reason ?? 'Geen reden opgegeven'}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </Card>

                        <Card className="p-5">
                            <h2 className="font-semibold">3. Aanvraag beoordelen</h2>
                            {!gekozenAanvraag ? (
                                <p className="text-muted-foreground mt-3 text-sm">Selecteer links een aanvraag om de details te zien.</p>
                            ) : (
                                <div className="mt-3 flex flex-col gap-4 text-sm">
                                    <div className="space-y-2 rounded-md border p-3">
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Medewerker</span>
                                            <span className="font-medium">{medewerkerNaam(gekozenAanvraag)}</span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Periode</span>
                                            <span>
                                                {datum(gekozenAanvraag.start_date)} – {datum(gekozenAanvraag.end_date)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Duur</span>
                                            <span>{dagen(gekozenAanvraag.days_requested)}</span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Status</span>
                                            <span>{statusLabels[gekozenAanvraag.status]}</span>
                                        </div>
                                        <div className="pt-1">
                                            <span className="text-muted-foreground block">Reden</span>
                                            <p className="mt-0.5">{gekozenAanvraag.reason ?? '–'}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="opmerking" className="text-muted-foreground block text-xs font-medium">
                                            Opmerking / keuze (optioneel)
                                        </label>
                                        <textarea
                                            id="opmerking"
                                            rows={3}
                                            value={opmerking}
                                            onChange={(e) => setOpmerking(e.target.value)}
                                            placeholder="Eventuele toelichting bij je goedkeuring of afwijzing..."
                                            className="mt-1.5 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-1">
                                        <Button
                                            onClick={() => goedkeuren(gekozenAanvraag.id)}
                                            className="bg-green-600 text-white hover:bg-green-700"
                                        >
                                            Goedkeuren
                                        </Button>
                                        <Button variant="outline" onClick={() => afwijzen(gekozenAanvraag.id)}>
                                            Afwijzen
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}