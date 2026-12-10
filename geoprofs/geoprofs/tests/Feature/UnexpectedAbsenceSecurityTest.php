<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\UnexpectedAbsenceNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UnexpectedAbsenceSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_werknemer_zonder_afdeling_kan_niet_melden(): void
    {
        Notification::fake();

        $employee = User::factory()->create([
            'role' => 'werknemer',
            'department_id' => null,
        ]);

        $response = $this->actingAs($employee)->post('/onverwachte-afwezigheid', [
            'absence_date' => '2027-01-20',
            'note' => 'Testmelding',
        ]);

        $response->assertSessionHasErrors('department');

        $this->assertDatabaseCount('unexpected_absences', 0);
    }

    public function test_manager_mag_geen_afwezigheid_melden(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
        ]);

        $response = $this->actingAs($manager)->post('/onverwachte-afwezigheid', [
            'absence_date' => '2027-01-20',
            'note' => 'Testmelding',
        ]);

        $response->assertForbidden();

        $this->assertDatabaseCount('unexpected_absences', 0);
    }

    public function test_werknemer_mag_geen_manager_notificaties_bekijken(): void
    {
        $employee = User::factory()->create([
            'role' => 'werknemer',
        ]);

        $response = $this->actingAs($employee)
            ->get('/manager/notificaties');

        $response->assertForbidden();
    }

    public function test_werknemer_met_afdeling_kan_afwezigheid_melden(): void
    {
        Notification::fake();

        $departmentId = DB::table('departments')->insertGetId([
            'name' => 'Testafdeling',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $employee = User::factory()->create([
            'role' => 'werknemer',
            'department_id' => $departmentId,
        ]);

        $response = $this->actingAs($employee)->post('/onverwachte-afwezigheid', [
            'absence_date' => '2027-01-20',
            'note' => 'Testmelding',
        ]);

        $response->assertRedirect('/dashboard');

        $this->assertDatabaseHas('unexpected_absences', [
            'user_id' => $employee->id,
            'department_id' => $departmentId,
            'note' => 'Testmelding',
        ]);
    }

    public function test_notificatie_gaat_alleen_naar_manager_van_dezelfde_afdeling(): void
    {
        Notification::fake();

        $ictId = DB::table('departments')->insertGetId([
            'name' => 'ICT Test',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $hrId = DB::table('departments')->insertGetId([
            'name' => 'HR Test',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $employee = User::factory()->create([
            'role' => 'werknemer',
            'department_id' => $ictId,
        ]);

        $ictManager = User::factory()->create([
            'role' => 'manager',
            'department_id' => $ictId,
        ]);

        $hrManager = User::factory()->create([
            'role' => 'manager',
            'department_id' => $hrId,
        ]);

        $response = $this->actingAs($employee)->post('/onverwachte-afwezigheid', [
            'absence_date' => '2027-01-20',
            'note' => 'Test afdeling',
        ]);

        $response->assertRedirect('/dashboard');

        $this->assertDatabaseHas('unexpected_absences', [
            'user_id' => $employee->id,
            'department_id' => $ictId,
            'note' => 'Test afdeling',
        ]);

        Notification::assertSentTo(
            $ictManager,
            UnexpectedAbsenceNotification::class
        );

        Notification::assertNotSentTo(
            $hrManager,
            UnexpectedAbsenceNotification::class
        );
    }

    public function test_dashboard_notificaties_zijn_alleen_voor_managers(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
        ]);

        $employee = User::factory()->create([
            'role' => 'werknemer',
        ]);

        $this->actingAs($manager)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('isManager', true)
                ->has('managerNotifications', 0)
                ->where('unreadNotificationCount', 0)
            );

        $this->actingAs($employee)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('isManager', false)
                ->has('managerNotifications', 0)
                ->where('unreadNotificationCount', 0)
            );
    }
}