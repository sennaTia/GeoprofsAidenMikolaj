<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LeaveBalanceController;
use App\Http\Controllers\LeaveRequestController;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use App\Http\Controllers\ApprovalProcedureController;
use App\Http\Controllers\AbsenceTransferController;
use App\Http\Controllers\StaffingPlanController;
use App\Http\Controllers\UnexpectedAbsenceController;
use App\Http\Controllers\ManagerNotificationController;
use App\Http\Controllers\DepartmentPlanningController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {

    Route::get('dashboard', [DashboardController::class, 'show'])->name('dashboard');

    Route::get('/mijn-aanvragen', [LeaveRequestController::class, 'myRequests']);


   Route::get('/team-aanvragen', [LeaveRequestController::class, 'teamRequests'])
    ->name('team-aanvragen');

Route::get('/verlof-goedkeuren', function () {
    $modelClass = \App\Models\LeaveRequest::class;

    $aanvragen = class_exists($modelClass)
        ? $modelClass::with('user')->latest()->get()
        : collect();

    return Inertia::render('verlof-goedkeuren', [
        'aanvragen' => $aanvragen,
    ]);
})->name('verlof-goedkeuren');


    Route::get('/kalender', function () {
        return Inertia::render('kalender');
    });

    Route::get('/hulp', function () {
        return Inertia::render('hulp');
    });

    Route::get('/verlof-aanvragen', function () {
        return Inertia::render('verlof-aanvragen');
    });

    Route::post('/verlof-aanvragen', [LeaveRequestController::class, 'store']);

    Route::get('/verlofsaldo', [LeaveBalanceController::class, 'show']);

    Route::get('/onverwachte-afwezigheid', function () {
        return Inertia::render('onverwachte-afwezigheid');
    })->name('unexpected-absence.create');

    Route::post('/onverwachte-afwezigheid', [UnexpectedAbsenceController::class, 'store'])
        ->name('unexpected-absence.store');

    Route::get('/manager/notificaties', [ManagerNotificationController::class, 'index'])
        ->name('manager.notificaties');

    Route::patch('/manager/notificaties/{id}/gelezen', [ManagerNotificationController::class, 'markAsRead'])
        ->name('manager.notificaties.gelezen');

    Route::get('/afdelingsplanning', [DepartmentPlanningController::class, 'index'])
        ->name('afdelingsplanning');
});

Route::middleware(['auth'])->group(function () {

    Route::post('/verlofaanvragen/{leaveRequest}/goedkeuren', [LeaveRequestController::class, 'approve']);

    Route::post('/verlofaanvragen/{leaveRequest}/afwijzen', [LeaveRequestController::class, 'reject']);

    Route::post('/verlofaanvragen/bulk-goedkeuren', [LeaveRequestController::class, 'approvebulk']);
});

Route::post('/inloggen', function (Request $request) {
    $sleutel = 'inloggen:' . strtolower((string) $request->input('email')) . '|' . $request->ip();

    if (RateLimiter::tooManyAttempts($sleutel, 5)) {
        return redirect('/login.html?fout=1');
    }

    $credentials = $request->only('email', 'password');

    if (! Auth::attempt($credentials)) {
        RateLimiter::hit($sleutel, 60);

        return redirect('/login.html?fout=1');
    }

    $user = Auth::user();
    $normaliseer = static fn (string $value): string => preg_replace(
        '/[\s_-]+/',
        '-',
        strtolower(trim($value))
    ) ?? '';

    $gekozenRol = $normaliseer((string) $request->input('rol', ''));
    $gebruikersRol = $normaliseer((string) ($user?->role ?? $user?->rol ?? ''));

    if ($gekozenRol !== '' && $gebruikersRol !== '' && $gekozenRol !== $gebruikersRol) {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        RateLimiter::hit($sleutel, 60);

        return redirect('/login.html?fout=1');
    }

    RateLimiter::clear($sleutel);
    $request->session()->regenerate();

    return redirect()->route('dashboard');
})->withoutMiddleware(ValidateCsrfToken::class);

Route::middleware('auth')->prefix('procedure')->group(function () {
    Route::get('/afdeling/{departmentId}', [ApprovalProcedureController::class, 'show']);
    Route::put('/afdeling/{departmentId}', [ApprovalProcedureController::class, 'update']);
});

Route::get('/absence-transfers', [AbsenceTransferController::class, 'index']);

Route::post('/leave-requests/{leaveRequestId}/transfer', [AbsenceTransferController::class, 'store']);

Route::post('/absence-transfers/{id}/retry', [AbsenceTransferController::class, 'retry']);

Schedule::command('leave:create-yearly-balances')->yearlyOn(1, 1, '00:00');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';

Route::get('/afwezigheid-inzien', [LeaveRequestController::class, 'absenceOverview'])
    ->middleware('auth')
    ->name('afwezigheid.inzien');

Route::get('/leave-requests/{leaveRequest}/staffing', [LeaveRequestController::class, 'staffing'])
    ->name('leave-requests.staffing');

Route::get('/staffing-plans', [StaffingPlanController::class, 'index'])
    ->name('staffing-plans.index');

Route::post('/staffing-plans', [StaffingPlanController::class, 'store'])
    ->name('staffing-plans.store');

Route::put('/staffing-plans/default', [StaffingPlanController::class, 'updateDefault'])
    ->name('staffing-plans.default');
