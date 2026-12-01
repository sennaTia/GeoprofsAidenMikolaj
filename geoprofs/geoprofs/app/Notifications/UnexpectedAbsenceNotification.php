<?php

namespace App\Notifications;

use App\Models\UnexpectedAbsence;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class UnexpectedAbsenceNotification extends Notification
{
    use Queueable;

    public function __construct(
        private UnexpectedAbsence $absence
    ) {
    }

    // Notificatie opslaan in de database
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    // Gegevens die de manager ontvangt
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Nieuwe melding onverwachte afwezigheid',

            'message' => 'Een werknemer heeft onverwachte afwezigheid gemeld.',

            'absence_id' => $this->absence->id,

            'employee_name' => $this->absence->user->name,

            'absence_date' => $this->absence->absence_date->format('Y-m-d'),

            'department_id' => $this->absence->department_id,
        ];
    }
}