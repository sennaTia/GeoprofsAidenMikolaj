<?php

namespace App\Http\Controllers;

use App\Notifications\UnexpectedAbsenceNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ManagerNotificationController extends Controller
{
    // Notificaties bekijken
    public function index(Request $request)
    {
        $user = $request->user();

        // Alleen managers hebben toegang
        if ($user->role !== 'manager') {
            abort(403, 'Geen toegang.');
        }

        // Notificaties van de ingelogde manager ophalen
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
                    'read_at' => $notification->read_at,
                ];
            });

        return Inertia::render('manager-notificaties', [
            'notifications' => $notifications,
        ]);
    }

    // Notificatie als gelezen markeren
    public function markAsRead(Request $request, string $id)
    {
        $user = $request->user();

        // Alleen managers hebben toegang
        if ($user->role !== 'manager') {
            abort(403, 'Geen toegang.');
        }

        // Alleen notificaties van deze manager
        $notification = $user->notifications()
            ->where('type', UnexpectedAbsenceNotification::class)
            ->where('id', $id)
            ->firstOrFail();

        // Als gelezen markeren
        $notification->markAsRead();

        return back()->with(
            'success',
            'Notificatie gemarkeerd als gelezen.'
        );
    }
}