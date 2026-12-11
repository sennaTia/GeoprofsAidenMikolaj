<?php

namespace Tests\Unit;

use App\Models\UnexpectedAbsence;
use App\Models\User;
use App\Notifications\UnexpectedAbsenceNotification;
use Tests\TestCase;

class UnexpectedAbsenceNotificationTest extends TestCase
{
    public function test_notificatie_bevat_juiste_gegevens(): void
    {
        // Testwerknemer maken
        $employee = new User();
        $employee->name = 'Test Werknemer';

        // Testmelding maken
        $absence = new UnexpectedAbsence();
        $absence->id = 1;
        $absence->department_id = 1;
        $absence->absence_date = '2027-01-20';

        // Werknemer koppelen aan de melding
        $absence->setRelation('user', $employee);

        // Notificatie maken
        $notification = new UnexpectedAbsenceNotification($absence);

        // Gegevens ophalen
        $data = $notification->toArray($employee);

        // Controleren of alles klopt
        $this->assertEquals('Test Werknemer', $data['employee_name']);
        $this->assertEquals('2027-01-20', $data['absence_date']);
        $this->assertEquals(1, $data['department_id']);
        $this->assertEquals(1, $data['absence_id']);
    }

    public function test_notificatie_gebruikt_database(): void
    {
        $absence = new UnexpectedAbsence();

        $notification = new UnexpectedAbsenceNotification($absence);

        $this->assertEquals(
            ['database'],
            $notification->via(new User())
        );
    }
}