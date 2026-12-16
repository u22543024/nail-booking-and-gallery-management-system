import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';


@Component({
  imports: [ CommonModule , RouterLink ],
  selector: 'app-home-page-component',
  styleUrl: './home-page-component.css',
  templateUrl: './home-page-component.html',
})
export class HomePageComponent {
 
isNavbarOpen = false;

toggleNavbar(): void {
  this.isNavbarOpen = !this.isNavbarOpen;
}

closeNavbar(): void {
  this.isNavbarOpen = false;
}

   nailDesigns = [
    {
      name: 'Elegant French Tips',
      category: 'Classic Collection',
      image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=700'
    },
    {
      name: 'Pink Glam',
      category: 'Luxury Collection',
      image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=700'
    },
    {
      name: 'Modern Nail Art',
      category: 'Creative Collection',
      image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=700'
    }
  ];

  services = [
    {
      name: 'Acrylic Nails',
      description: 'Beautiful, durable nails with your favourite shape and style.',
      icon: '💅'
    },
    {
      name: 'Gel Nails',
      description: 'A glossy, elegant finish that keeps your nails looking fresh.',
      icon: '✨'
    },
    {
      name: 'Manicure',
      description: 'Give your natural nails the care and attention they deserve.',
      icon: '🌸'
    },
    {
      name: 'Nail Art',
      description: 'Express your personality with unique and creative designs.',
      icon: '🎨'
    }
  ];

}
