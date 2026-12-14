<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\LeaveRequest;
use App\Models\UnexpectedAbsence;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DepartmentPlanningController extends Controller
{
    public function index(Request $request)
    {
        $manager = $request->user();

        if ($manager->role !== 'manager') {
            abort(403, 'Alleen managers hebben toegang.');
        }

        if (!$manager->department_id) {
            abort(403, 'Manager heeft geen afdeling.');
        }

        $validated = $request->validate([
            'datum' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $datum = $validated['datum'] ?? now('Europe/Amsterdam')->toDateString();

        $departmentId = $manager->department_id;

        $medewerkers = User::where('department_id', $departmentId)
            ->where('role', 'werknemer')
            ->get();

        $medewerkerIds = $medewerkers->pluck('id');

        $verlofaanvragen = LeaveRequest::whereIn('user_id', $medewerkerIds)
            ->where('status', 'goedgekeurd')
            ->get();

        $onverwachteAfwezigheden = UnexpectedAbsence::whereIn('user_id', $medewerkerIds)
            ->where('department_id', $departmentId)
            ->get();

        $afwezigeMedewerkerIds = collect();

        foreach ($verlofaanvragen as $verlof) {
            $start = Carbon::parse($verlof->start_date)->toDateString();
            $eind = Carbon::parse($verlof->end_date)->toDateString();

            if ($datum >= $start && $datum <= $eind) {
                $afwezigeMedewerkerIds->push($verlof->user_id);
            }
        }

        foreach ($onverwachteAfwezigheden as $afwezigheid) {
            $afwezigOp = Carbon::parse($afwezigheid->absence_date)->toDateString();

            if ($afwezigOp === $datum) {
                $afwezigeMedewerkerIds->push($afwezigheid->user_id);
            }
        }

        $aantalAfwezig = $afwezigeMedewerkerIds->unique()->count();

        $totaalMedewerkers = $medewerkers->count();

        $afwezigheidspercentage = $totaalMedewerkers > 0
            ? round(($aantalAfwezig / $totaalMedewerkers) * 100, 1)
            : 0;

        $planning = collect();

        foreach ($verlofaanvragen as $verlof) {
            $medewerker = $medewerkers->firstWhere('id', $verlof->user_id);

            $planning->push([
                'id' => 'verlof-' . $verlof->id,
                'medewerker' => $medewerker?->name ?? 'Onbekend',
                'type' => 'Verlof',
                'start_date' => Carbon::parse($verlof->start_date)->toDateString(),
                'end_date' => Carbon::parse($verlof->end_date)->toDateString(),
                'reden' => $verlof->reason,
            ]);
        }

        foreach ($onverwachteAfwezigheden as $afwezigheid) {
            $medewerker = $medewerkers->firstWhere('id', $afwezigheid->user_id);

            $afwezigOp = Carbon::parse($afwezigheid->absence_date)->toDateString();

            $planning->push([
                'id' => 'afwezigheid-' . $afwezigheid->id,
                'medewerker' => $medewerker?->name ?? 'Onbekend',
                'type' => 'Onverwachte afwezigheid',
                'start_date' => $afwezigOp,
                'end_date' => $afwezigOp,
                'reden' => $afwezigheid->note,
            ]);
        }

        return Inertia::render('afdelingsplanning', [
            'datum' => $datum,
            'totaalMedewerkers' => $totaalMedewerkers,
            'aantalAfwezig' => $aantalAfwezig,
            'afwezigheidspercentage' => $afwezigheidspercentage,
            'planning' => $planning
                ->sortBy('start_date')
                ->values(),
        ]);
    }
}