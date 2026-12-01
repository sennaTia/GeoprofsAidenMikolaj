<?php

namespace App\Console\Commands;

use App\Models\UnexpectedAbsence;
use App\Models\User;
use App\Notifications\UnexpectedAbsenceNotification;
use Illuminate\Console\Command;

class RetryUnexpectedAbsenceNotifications extends Command
{
    protected $signature = 'absence:retry-notifications';

    protected $description = 'Probeer mislukte afwezigheidsnotificaties opnieuw te versturen';

    public function handle(): int
    {
        // Zoek mislukte meldingen die minder dan 3 keer geprobeerd zijn
        $absences = UnexpectedAbsence::with('user')
            ->where('notification_status', 'failed')
            ->where('notification_attempts', '<', 3)
            ->get();

        foreach ($absences as $absence) {

            // Nieuwe poging registreren
            $absence->increment('notification_attempts');

            try {
                // Zoek managers van dezelfde afdeling
                $managers = User::where('role', 'manager')
                    ->where('department_id', $absence->department_id)
                    ->get();

                if ($managers->isEmpty()) {
                    $absence->update([
                        'notification_status' => 'failed',
                    ]);

                    $this->warn("Geen manager gevonden voor melding {$absence->id}");
                    continue;
                }

                foreach ($managers as $manager) {

                    // Controleer of deze manager de notificatie al heeft
                    $exists = $manager->notifications()
                        ->where('type', UnexpectedAbsenceNotification::class)
                        ->where('data->absence_id', $absence->id)
                        ->exists();

                    if (!$exists) {
                        $manager->notify(
                            new UnexpectedAbsenceNotification($absence)
                        );
                    }
                }

                // Alle managers hebben nu een notificatie
                $absence->update([
                    'notification_status' => 'sent',
                ]);

                $this->info("Melding {$absence->id} succesvol verwerkt");

            } catch (\Throwable $exception) {

                $absence->update([
                    'notification_status' => 'failed',
                ]);

                report($exception);

                $this->error("Melding {$absence->id} is mislukt");
            }
        }

        $this->info('Controle afgerond.');

        return self::SUCCESS;
    }
}