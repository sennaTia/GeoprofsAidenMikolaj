<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Http\Controllers\AbsenceTransferController;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::call(fn () => (new AbsenceTransferController())->retryFailed())->everyFifteenMinutes();

Schedule::command('absence:retry-notifications')->everyFiveMinutes();
