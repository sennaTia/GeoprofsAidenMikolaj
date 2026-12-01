<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UnexpectedAbsence extends Model
{
    protected $fillable = [
        'user_id',
        'department_id',
        'absence_date',
        'note',
        'notification_status',
        'notification_attempts',
    ];

    protected function casts(): array
    {
        return [
            'absence_date' => 'date',
            'notification_attempts' => 'integer',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }
}