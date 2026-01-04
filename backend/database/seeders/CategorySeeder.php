<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Raw Materials', 'description' => 'Paper, Ink, Canvas'],
            ['name' => 'Finished Goods', 'description' => 'Frames, Printed Works'],
            ['name' => 'Services', 'description' => 'Design, Installation, repair'],
            ['name' => 'Equipment', 'description' => 'Tools & Machinery'],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
