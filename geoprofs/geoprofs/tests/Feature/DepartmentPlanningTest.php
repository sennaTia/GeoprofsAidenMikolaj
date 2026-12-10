<?php

namespace Tests\Feature;

use App\Models\UnexpectedAbsence;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DepartmentPlanningTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    private function maakAfdeling(string $naam): int
    {
        return DB::table('departments')->insertGetId([
            'name' => $naam,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_werknemer_mag_afdelingsplanning_niet_bekijken(): void
    {
        $afdelingId = $this->maakAfdeling('ICT');

        $werknemer = User::factory()->create([
            'role' => 'werknemer',
            'department_id' => $afdelingId,
        ]);

        $this->actingAs($werknemer)
            ->get('/afdelingsplanning')
            ->assertForbidden();
    }

    public function test_manager_ziet_alleen_eigen_afdeling(): void
    {
        $ictId = $this->maakAfdeling('ICT');
        $hrId = $this->maakAfdeling('HR');

        $manager = User::factory()->create([
            'role' => 'manager',
            'department_id' => $ictId,
        ]);

        User::factory()->create([
            'role' => 'werknemer',
            'department_id' => $ictId,
        ]);

        User::factory()->create([
            'role' => 'werknemer',
            'department_id' => $hrId,
        ]);

        $this->actingAs($manager)
            ->get('/afdelingsplanning')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('afdelingsplanning')
                ->where('totaalMedewerkers', 1)
                ->etc()
            );
    }

    public function test_onverwachte_afwezigheid_wordt_meegenomen(): void
    {
        $afdelingId = $this->maakAfdeling('ICT');

        $manager = User::factory()->create([
            'role' => 'manager',
            'department_id' => $afdelingId,
        ]);

        $werknemer = User::factory()->create([
            'role' => 'werknemer',
            'department_id' => $afdelingId,
        ]);

        UnexpectedAbsence::create([
            'user_id' => $werknemer->id,
            'department_id' => $afdelingId,
            'absence_date' => '2027-01-20',
            'note' => 'Onverwacht afwezig',
            'notification_status' => 'sent',
            'notification_attempts' => 1,
        ]);

        $this->actingAs($manager)
            ->get('/afdelingsplanning?datum=2027-01-20')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('afdelingsplanning')
                ->where('totaalMedewerkers', 1)
                ->where('aantalAfwezig', 1)
                ->where('afwezigheidspercentage', 100)
                ->has('planning', 1)
                ->where('planning.0.type', 'Onverwachte afwezigheid')
                ->etc()
            );
    }

    public function test_wijziging_is_zichtbaar_bij_nieuw_verzoek(): void
    {
        $afdelingId = $this->maakAfdeling('ICT');

        $manager = User::factory()->create([
            'role' => 'manager',
            'department_id' => $afdelingId,
        ]);

        $werknemer = User::factory()->create([
            'role' => 'werknemer',
            'department_id' => $afdelingId,
        ]);

        $this->actingAs($manager)
            ->get('/afdelingsplanning?datum=2027-01-20')
            ->assertInertia(fn (Assert $page) => $page
                ->component('afdelingsplanning')
                ->where('aantalAfwezig', 0)
                ->etc()
            );

        UnexpectedAbsence::create([
            'user_id' => $werknemer->id,
            'department_id' => $afdelingId,
            'absence_date' => '2027-01-20',
            'note' => 'Nieuwe melding',
            'notification_status' => 'sent',
            'notification_attempts' => 1,
        ]);

        $this->actingAs($manager)
            ->get('/afdelingsplanning?datum=2027-01-20')
            ->assertInertia(fn (Assert $page) => $page
                ->component('afdelingsplanning')
                ->where('aantalAfwezig', 1)
                ->etc()
            );
    }
}