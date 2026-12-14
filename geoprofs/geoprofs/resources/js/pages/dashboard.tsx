import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface Aanvraag {
    id: number;
    start_date: string;
    end_date: string;
    reason: string | null;
    status: 'in_behandeling' | 'goedgekeurd' | 'afgewezen';
    days_requested: number;
}

interface ManagerNotification {
    id: string;
    title: string;
    employee_name: string;
    absence_date: string;
    created_at: string;
    read_at: boolean;
}

interface DashboardProps {
    jaar: number;
    totaal: number | null;
    opgenomen: number;
    resterend: number | null;
    inBehandeling: number;
    aantalOpenstaand: number;
    recenteAanvragen: Aanvraag[];
    isManager: boolean;
    managerNotifications: ManagerNotification[];
    unreadNotificationCount: number;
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

const statussen = {
    goedgekeurd: {
        label: 'Goedgekeurd',
        className: 'bg-green-100 text-green-700',
    },
    in_behandeling: {
        label: 'In afwachting',
        className: 'bg-amber-100 text-amber-700',
    },
    afgewezen: {
        label: 'Afgewezen',
        className: 'bg-red-100 text-red-700',
    },
};

function dagen(aantal: number) {
    return `${aantal.toLocaleString('nl-NL')} ${
        aantal > 0 && aantal < 2 ? 'dag' : 'dagen'
    }`;
}

function datum(waarde: string) {
    return new Date(waarde).toLocaleDateString('nl-NL', {
        day: '2-digit',
        month: 'short',
        timeZone: 'UTC',
    });
}

function SaldoKaart({
    titel,
    waarde,
    toelichting,
}: {
    titel: string;
    waarde: string;
    toelichting: string;
}) {
    return (
        <Card className="p-5">
            <p className="text-muted-foreground text-sm font-medium">
                {titel}
            </p>

            <p className="mt-2 text-3xl">{waarde}</p>

            <p className="text-muted-foreground mt-2 text-xs">
                {toelichting}
            </p>
        </Card>
    );
}

feature/ongeoorloofde-afwezigheid
export default function Dashboard({
    jaar,
    totaal,
    opgenomen,
    resterend,
    inBehandeling,
    aantalOpenstaand,
    recenteAanvragen,
    isManager,
    managerNotifications,
    unreadNotificationCount,
}: DashboardProps) {
    const { props } = usePage<PagePropsWithAuth>();
    const user = props.auth?.user;
    const rolWaarde = (user?.role ?? user?.rol ?? '').toLowerCase();
    const isManagerViaAuth = Boolean(user?.is_manager) || rolWaarde.includes('manager');
dev
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-wide text-blue-600 uppercase">
                            Werknemersportaal
                        </p>

                        <h1 className="text-2xl">Dashboard</h1>

                        <p className="text-muted-foreground text-sm">
                            Je verloftegoed en recente aanvragen in één overzicht.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button
                            asChild
                            className="bg-blue-600 text-white hover:bg-blue-700"
                        >
                            <Link href="/verlof-aanvragen">
                                Verlof aanvragen
                            </Link>
                        </Button>

                        {isManager && (
                            <Button asChild variant="outline">
                                <Link href="/verlof-goedkeuren">Verlof goedkeuren</Link>
                            </Button>
                        )}

                        <Button asChild variant="outline">
                            <Link href="/team-aanvragen">
                                Teamoverzicht
                            </Link>
                        </Button>

                        <Button asChild variant="outline">
                            <Link href="/afwezigheid-inzien">
                                Afwezigheid inzien
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <SaldoKaart
                        titel="Opgenomen verlof"
                        waarde={dagen(opgenomen)}
                        toelichting={
                            totaal === null
                                ? `nog geen saldo ingesteld voor ${jaar}`
                                : `van ${dagen(totaal)}`
                        }
                    />

                    <SaldoKaart
                        titel="Resterend tegoed"
                        waarde={
                            resterend === null
                                ? '-'
                                : dagen(resterend)
                        }
                        toelichting={
                            resterend === null
                                ? `nog geen saldo ingesteld voor ${jaar}`
                                : `beschikbaar in ${jaar}`
                        }
                    />

                    <SaldoKaart
                        titel="In behandeling"
                        waarde={dagen(inBehandeling)}
                        toelichting={`${aantalOpenstaand} openstaande ${
                            aantalOpenstaand === 1
                                ? 'aanvraag'
                                : 'aanvragen'
                        }`}
                    />
                </div>

                <Card className="p-5">
                    <h2 className="font-semibold">
                        Recente verlofaanvragen
                    </h2>

                    {recenteAanvragen.length === 0 ? (
                        <p className="text-muted-foreground mt-4 text-sm">
                            Je hebt nog geen verlof aangevraagd.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="mt-4 w-full text-left text-sm">
                                <thead>
                                    <tr className="text-muted-foreground border-b text-xs uppercase">
                                        <th className="py-2 pr-4 font-medium">
                                            Periode
                                        </th>

                                        <th className="py-2 pr-4 font-medium">
                                            Reden
                                        </th>

                                        <th className="py-2 pr-4 font-medium">
                                            Status
                                        </th>

                                        <th className="py-2 text-right font-medium">
                                            Duur
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recenteAanvragen.map((aanvraag) => (
                                        <tr
                                            key={aanvraag.id}
                                            className="border-b last:border-0"
                                        >
                                            <td className="py-3 pr-4 whitespace-nowrap">
                                                {datum(aanvraag.start_date)} – {datum(aanvraag.end_date)}
                                            </td>

                                            <td className="text-muted-foreground py-3 pr-4">
                                                {aanvraag.reason ?? '–'}
                                            </td>

                                            <td className="py-3 pr-4">
                                                <span
                                                    className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap ${
                                                        statussen[aanvraag.status]
                                                            .className
                                                    }`}
                                                >
                                                    {
                                                        statussen[aanvraag.status]
                                                            .label
                                                    }
                                                </span>
                                            </td>

                                            <td className="py-3 text-right whitespace-nowrap">
                                                {dagen(aanvraag.days_requested)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>

                {isManager && (
                    <Card className="p-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="font-semibold">
                                    Onverwachte afwezigheid
                                </h2>

                                <p className="text-muted-foreground mt-1 text-sm">
                                    {unreadNotificationCount} ongelezen meldingen
                                </p>
                            </div>

                            <Button asChild variant="outline">
                                <Link href="/manager/notificaties">
                                    Alle meldingen
                                </Link>
                            </Button>
                        </div>

                        {managerNotifications.length === 0 ? (
                            <p className="text-muted-foreground mt-4 text-sm">
                                Er zijn nog geen meldingen.
                            </p>
                        ) : (
                            <div className="mt-4 space-y-3">
                                {managerNotifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {notification.employee_name}
                                            </p>

                                            <p className="text-muted-foreground text-sm">
                                                Afwezig op:{' '}
                                                {notification.absence_date
                                                    .split('-')
                                                    .reverse()
                                                    .join('-')}
                                            </p>

                                            <p className="text-muted-foreground text-xs">
                                                Gemeld op:{' '}
                                                {notification.created_at}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-md px-2 py-1 text-xs font-medium ${
                                                notification.read_at
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-orange-100 text-orange-700'
                                            }`}
                                        >
                                            {notification.read_at
                                                ? 'Gelezen'
                                                : 'Ongelezen'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}