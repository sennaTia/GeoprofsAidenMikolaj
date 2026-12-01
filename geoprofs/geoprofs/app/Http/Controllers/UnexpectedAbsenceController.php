<?php

namespace App\Http\Controllers;

use App\Models\UnexpectedAbsence;
use App\Models\User;
use App\Notifications\UnexpectedAbsenceNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

class UnexpectedAbsenceController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        // Alleen werknemers mogen afwezigheid melden
        if ($user->role !== 'werknemer') {
            abort(403, 'Je hebt geen toestemming om dit te doen.');
        }

        // Controleren of werknemer een afdeling heeft
        if ($user->department_id === null) {
            return back()->withErrors([
                'department' => 'Je bent niet gekoppeld aan een afdeling.',
            ]);
        }

        // Formulier controleren
        $data = $request->validate([
            'absence_date' => ['required', 'date'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        // Afwezigheid opslaan
        $absence = UnexpectedAbsence::create([
            'user_id' => $user->id,
            'department_id' => $user->department_id,
            'absence_date' => $data['absence_date'],
            'note' => $data['note'] ?? null,
            'notification_status' => 'pending',
            'notification_attempts' => 0,
        ]);

        // Managers zoeken binnen dezelfde afdeling
        $managers = User::where('role', 'manager')
            ->where('department_id', $user->department_id)
            ->get();

        // Geen manager gevonden
        if ($managers->isEmpty()) {
            $absence->update([
                'notification_status' => 'failed',
            ]);
        } else {
            // Poging registreren
            $absence->increment('notification_attempts');

            try {
                // Notificatie versturen
                Notification::send(
                    $managers,
                    new UnexpectedAbsenceNotification($absence->load('user'))
                );

                // Succesvol opgeslagen in notificatietabel
                $absence->update([
                    'notification_status' => 'sent',
                ]);

            } catch (\Throwable $exception) {

                // Mislukte notificatie registreren
                $absence->update([
                    'notification_status' => 'failed',
                ]);

                report($exception);
            }
        }

        return redirect('/dashboard')->with(
            'success',
            'Je afwezigheidsmelding is opgeslagen.'
        );
    }
}