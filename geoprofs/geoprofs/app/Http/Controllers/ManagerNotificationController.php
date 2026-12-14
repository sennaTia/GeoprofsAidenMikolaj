<?php

namespace App\Http\Controllers;

use App\Notifications\UnexpectedAbsenceNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ManagerNotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'manager') {
            abort(403, 'Geen toegang.');
        }

        $notifications = $user->notifications()
            ->where('type', UnexpectedAbsenceNotification::class)
            ->latest()
            ->get()
            ->map(function ($notification) {
                return [
                    'id' => $notification->id,
                    'title' => $notification->data['title'],
                    'message' => $notification->data['message'],
                    'employee_name' => $notification->data['employee_name'],
                    'absence_date' => $notification->data['absence_date'],
                    'created_at' => $notification->created_at
                        ->copy()
                        ->timezone('Europe/Amsterdam')
                        ->format('d-m-Y H:i:s'),
                    'read_at' => $notification->read_at
                        ? $notification->read_at
                            ->copy()
                            ->timezone('Europe/Amsterdam')
                            ->format('d-m-Y H:i:s')
                        : null,
                ];
            });

        return Inertia::render('manager-notificaties', [
            'notifications' => $notifications,
        ]);
    }

    public function markAsRead(Request $request, string $id)
    {
        $user = $request->user();

        if ($user->role !== 'manager') {
            abort(403, 'Geen toegang.');
        }

        $notification = $user->notifications()
            ->where('type', UnexpectedAbsenceNotification::class)
            ->where('id', $id)
            ->firstOrFail();

        $notification->markAsRead();

        return back()->with(
            'success',
            'Notificatie gemarkeerd als gelezen.'
        );
    }
}