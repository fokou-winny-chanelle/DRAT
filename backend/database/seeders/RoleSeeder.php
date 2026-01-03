<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'super_admin', 'description' => 'Full system access'],
            ['name' => 'store_manager', 'description' => 'Manage store stock and operations'],
            ['name' => 'cashier', 'description' => 'Process sales only'],
            ['name' => 'production_user', 'description' => 'Request materials only'],
        ];

        foreach ($roles as $role) {
            Role::create($role);
        }
    }
}
