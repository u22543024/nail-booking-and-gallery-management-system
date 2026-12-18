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
      image: '/Images/Image-01.jpeg'
    },
    {
      name: 'Pink Glam',
      category: 'Luxury Collection',
      image: '/Images/Image-04.jpeg'
    },
    {
      name: 'Modern Nail Art',
      category: 'Creative Collection',
      image: '/Images/Image-03.jpeg'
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
