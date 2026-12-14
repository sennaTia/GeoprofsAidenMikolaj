import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Manager notificaties',
        href: '/manager/notificaties',
    },
];

type Notification = {
    id: string;
    title: string;
    message: string;
    employee_name: string;
    absence_date: string;
    created_at: string;
    read_at: string | null;
};

type Props = {
    notifications: Notification[];
};

export default function ManagerNotificaties({ notifications }: Props) {
    function markAsRead(id: string) {
        router.patch(`/manager/notificaties/${id}/gelezen`, {}, {
            preserveScroll: true,
        });
    }

    const unreadCount = notifications.filter(
        (notification) => notification.read_at === null
    ).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manager notificaties" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold">
                        Meldingen van afwezigheid
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Bekijk hier onverwachte afwezigheidsmeldingen
                        van medewerkers binnen jouw afdeling.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border bg-card p-6">
                        <p className="text-sm text-muted-foreground">
                            Totaal meldingen
                        </p>

                        <p className="mt-2 text-3xl font-bold">
                            {notifications.length}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-6">
                        <p className="text-sm text-muted-foreground">
                            Ongelezen meldingen
                        </p>

                        <p className="mt-2 text-3xl font-bold text-orange-500">
                            {unreadCount}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    {notifications.length === 0 ? (
                        <div className="rounded-xl border bg-card p-6">
                            <p className="text-muted-foreground">
                                Er zijn momenteel geen meldingen.
                            </p>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className="rounded-xl border bg-card p-6 shadow-sm"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <h2 className="text-lg font-semibold">
                                        {notification.title}
                                    </h2>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                                            notification.read_at === null
                                                ? 'bg-orange-100 text-orange-700'
                                                : 'bg-green-100 text-green-700'
                                        }`}
                                    >
                                        {notification.read_at === null
                                            ? 'Ongelezen'
                                            : 'Gelezen'}
                                    </span>

                                    {notification.read_at === null && (
                                        <button
                                            type="button"
                                            onClick={() => markAsRead(notification.id)}
                                            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                                        >
                                            Markeer als gelezen
                                        </button>
                                    )}
                                </div>

                                <p className="mt-3 text-sm text-muted-foreground">
                                    {notification.message}
                                </p>

                                <div className="mt-4 space-y-2 text-sm">
                                    <p>
                                        <strong>Medewerker:</strong>{' '}
                                        {notification.employee_name}
                                    </p>

                                    <p>
                                        <strong>Datum afwezigheid:</strong>{' '}
                                        {notification.absence_date
                                            .split('-')
                                            .reverse()
                                            .join('-')}
                                    </p>

                                    <p>
                                        <strong>Melding ontvangen:</strong>{' '}
                                        {notification.created_at}
                                    </p>

                                    {notification.read_at !== null && (
                                        <p>
                                            <strong>Gelezen op:</strong>{' '}
                                            {notification.read_at}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}