// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { RouterLink } from '@angular/router';
// import { NailDesign } from '../../models/nail-design';

// @Component({
//   imports: [CommonModule, RouterLink],
//   selector: 'app-gallery-component',
//   styleUrl: './gallery-component.css',
//   templateUrl: './gallery-component.html',
// })
// export class GalleryComponent {
//    categories: string[] = [
//     'All Designs',
//     'Acrylic',
//     'Gel',
//     'French Tips',
//     'Nail Art'
//   ];

//   activeCategory = 'All Designs';

//   selectedDesign: NailDesign | null = null;

//   nailDesigns: NailDesign[] = [
//     {
//       id: 1,
//       name: 'Classic French Tips',
//       category: 'French Tips',
//       image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900',
//       description: 'Timeless French tips with a clean and elegant finish.'
//     },
//     {
//       id: 2,
//       name: 'Pink Glam',
//       category: 'Acrylic',
//       image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=900',
//       description: 'Beautiful pink nails for a soft and glamorous look.'
//     },
//     {
//       id: 3,
//       name: 'Elegant Nail Art',
//       category: 'Nail Art',
//       image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900',
//       description: 'Creative nail art for a unique personal style.'
//     },
//     {
//       id: 4,
//       name: 'Glossy Gel Nails',
//       category: 'Gel',
//       image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=900',
//       description: 'A glossy gel finish for a sophisticated appearance.'
//     },
//     {
//       id: 5,
//       name: 'Luxury Acrylic',
//       category: 'Acrylic',
//       image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900',
//       description: 'Stylish acrylic nails with a beautiful finish.'
//     },
//     {
//       id: 6,
//       name: 'Creative French',
//       category: 'French Tips',
//       image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900',
//       description: 'A modern take on the classic French manicure.'
//     }
//   ];

//   get filteredDesigns(): NailDesign[] {
//     if (this.activeCategory === 'All Designs') {
//       return this.nailDesigns;
//     }

//     return this.nailDesigns.filter(
//       design => design.category === this.activeCategory
//     );
//   }

//   selectCategory(category: string): void {
//     this.activeCategory = category;
//   }

//   viewDesign(design: NailDesign): void {
//     this.selectedDesign = design;
//   }

//   closeDesign(): void {
//     this.selectedDesign = null;
//   }
// }

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Gallery } from '../../models/gallery';
import { GalleryService } from '../../services/gallery-service';
import { ChangeDetectorRef } from '@angular/core';
import { environment } from '../../environments/environment.prod';

@Component({
  imports: [CommonModule, RouterLink],
  selector: 'app-gallery-component',
  styleUrl: './gallery-component.css',
  templateUrl: './gallery-component.html',
})
export class GalleryComponent implements OnInit {

  categories: string[] = ['All Designs'];

  activeCategory = 'All Designs';

  galleryItems: Gallery[] = [];

  selectedDesign: Gallery | null = null;

  isLoading = false;
  errorMessage = '';

  private imageBaseUrl =  environment.apiUrl.replace('/api', '');;

  constructor(private galleryService: GalleryService, private cdRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadGalleryItems();
  }

  loadGalleryItems(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.galleryService.getActiveGalleryItems().subscribe({
      next: (response) => {
        this.galleryItems = response;

        // Get unique categories from active gallery items
        const uniqueCategories = [
          ...new Set(
            response.map(item => item.category)
              .filter(category => !!category)
          )
        ];

        this.categories = ['All Designs', ...uniqueCategories];

        this.isLoading = false;
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error loading gallery:', error);

        this.errorMessage =
          'Unable to load gallery designs. Please try again later.';

        this.isLoading = false;
        this.cdRef.detectChanges();
      }
    });
  }

  get filteredDesigns(): Gallery[] {
    if (this.activeCategory === 'All Designs') {
      return this.galleryItems;
    }

    return this.galleryItems.filter(
      design => design.category === this.activeCategory
    );
  }

  selectCategory(category: string): void {
    this.activeCategory = category;
  }

  viewDesign(design: Gallery): void {
    this.selectedDesign = design;
  }

  closeDesign(): void {
    this.selectedDesign = null;
  }

  getImageUrl(imageUrl: string): string {
    if (!imageUrl) {
      return '';
    }

    // Return the URL unchanged if it is already absolute
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }

    // Convert relative image paths into full URLs
    return `${this.imageBaseUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  }
}
