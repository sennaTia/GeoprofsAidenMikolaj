<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('unexpected_absences', function (Blueprint $table) {
            $table->id();

            // De werknemer die de afwezigheid meldt
            $table->foreignId('user_id')
                ->constrained('users');

            // De afdeling van de werknemer
            $table->foreignId('department_id')
                ->constrained('departments');

            // Datum waarop de werknemer afwezig is
            $table->date('absence_date');

            // Eventuele toelichting
            $table->string('note', 255)->nullable();

            // Status van de notificatie
            $table->string('notification_status')
                ->default('pending');

            // Aantal pogingen om de notificatie te versturen
            $table->unsignedInteger('notification_attempts')
                ->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('unexpected_absences');
    }
};