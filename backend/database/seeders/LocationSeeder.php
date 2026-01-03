<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Location;

class LocationSeeder extends Seeder
{
    public function run(): void
    {
        Location::create([
            'name' => 'Yaoundé Store',
            'type' => 'store',
            'address' => 'Yaoundé Central',
            'status' => true,
        ]);

        Location::create([
            'name' => 'Limbe Store',
            'type' => 'store',
            'address' => 'Limbe Global',
            'status' => true,
        ]);

        Location::create([
            'name' => 'Bamenda Store',
            'type' => 'store',
            'address' => 'Bamenda Main',
            'status' => true,
        ]);

        Location::create([
            'name' => 'Main Production',
            'type' => 'production',
            'address' => 'Factory Floor',
            'status' => true,
        ]);
    }
}
