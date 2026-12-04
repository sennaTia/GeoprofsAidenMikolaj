<?php

namespace App\Http\Controllers;

use App\Models\LeaveRequest;
use App\Notifications\UnexpectedAbsenceNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();
        $jaar = now()->year;

        $saldo = $user->leaveBalances()->where('year', $jaar)->first();
        $aanvragenDitJaar = $user->leaveRequests()->whereYear('start_date', $jaar);

        $opgenomen = (float) (clone $aanvragenDitJaar)
            ->where('status', 'goedgekeurd')
            ->sum('days_requested');

        $inBehandeling = (clone $aanvragenDitJaar)
            ->where('status', 'in_behandeling');

        $isManager = $user->role === 'manager';

        $managerNotifications = collect();
        $unreadNotificationCount = 0;

        if ($isManager) {
            $notificationQuery = $user->notifications()
                ->where('type', UnexpectedAbsenceNotification::class);

            $unreadNotificationCount = (clone $notificationQuery)
                ->whereNull('read_at')
                ->count();

            $managerNotifications = (clone $notificationQuery)
                ->latest()
                ->take(5)
                ->get()
                ->map(fn ($notification) => [
                    'id' => $notification->id,
                    'title' => $notification->data['title'] ?? '',
                    'employee_name' => $notification->data['employee_name'] ?? '',
                    'absence_date' => $notification->data['absence_date'] ?? '',
                    'created_at' => $notification->created_at
                        ->copy()
                        ->timezone('Europe/Amsterdam')
                        ->format('d-m-Y H:i'),
                    'read_at' => $notification->read_at !== null,
                ]);
        }

        return Inertia::render('dashboard', [
            'jaar' => $jaar,
            'totaal' => $saldo ? (float) $saldo->total_days : 30.0,
            'opgenomen' => $opgenomen,
            'resterend' => ($saldo ? (float) $saldo->total_days : 30.0) - $opgenomen,
            'inBehandeling' => (float) (clone $inBehandeling)->sum('days_requested'),
            'aantalOpenstaand' => (clone $inBehandeling)->count(),
            'recenteAanvragen' => $user->leaveRequests()
                ->latest('start_date')
                ->take(5)
                ->get()
                ->map(fn (LeaveRequest $aanvraag) => [
                    'id' => $aanvraag->id,
                    'start_date' => $aanvraag->start_date->toDateString(),
                    'end_date' => $aanvraag->end_date->toDateString(),
                    'reason' => $aanvraag->reason,
                    'status' => $aanvraag->status,
                    'days_requested' => (float) $aanvraag->days_requested,
                ]),
            'isManager' => $isManager,
            'managerNotifications' => $managerNotifications,
            'unreadNotificationCount' => $unreadNotificationCount,
        ]);
    }
}