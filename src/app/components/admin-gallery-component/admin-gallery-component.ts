import { Component, OnInit } from '@angular/core';
import { GalleryService } from '../../services/gallery-service';
import { Gallery } from '../../models/gallery';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef} from '@angular/core';
import { environment } from '../../environments/environment.prod';


@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-gallery-component',
  styleUrl: './admin-gallery-component.css',
  templateUrl: './admin-gallery-component.html',
})
export class AdminGalleryComponent implements OnInit {


  constructor(private cdr: ChangeDetectorRef,private galleryService: GalleryService) {}
  private readonly imageBaseUrl = environment.apiUrl.replace('/api', '');

  galleryItems: Gallery[] = [];
  filteredGalleryItems: Gallery[] = [];

  searchTerm = '';
  selectedCategory = 'All';
  selectedStatus = 'All';

  categories: string[] = [
    'All',
    'Acrylic',
    'Gel',
    'French Tips',
    'Nail Art',
    'Other'
  ];

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  showForm = false;
  isEditMode = false;

  selectedGalleryId: number | null = null;

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  galleryForm = this.emptyForm();

  private emptyForm() {
    return {
      title: '',
      description: '',
      category: '',
      isActive: true
    };
  }

  ngOnInit(): void {
    this.loadGalleryItems();
    this.cdr.detectChanges();
  }

  // Load all gallery items
  loadGalleryItems(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.galleryService .getAllGalleryItems().subscribe({
      next: (response) => {

        this.galleryItems = response;

        this.filterGalleryItems();

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {

        console.error('Error loading gallery:', error);

        this.errorMessage = 'Unable to load gallery images. Please try again.';

        this.isLoading = false;
         this.cdr.detectChanges();
      }
    });
  }

  // Search and filter
  filterGalleryItems(): void {

    const search = this.searchTerm.trim().toLowerCase();

    this.filteredGalleryItems = this.galleryItems.filter(item => {

      const matchesSearch =
        item.title.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search);

      const matchesCategory =
        this.selectedCategory === 'All' ||
        item.category === this.selectedCategory;

      const matchesStatus =
        this.selectedStatus === 'All' ||
        (this.selectedStatus === 'Active' && item.isActive) ||
        (this.selectedStatus === 'Inactive' && !item.isActive);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }

  // Image URL
  getImageUrl(imageUrl: string): string {
    return `${this.imageBaseUrl}${imageUrl}`;
  }

  // Open add form
  openAddForm(): void {

    this.isEditMode = false;
    this.selectedGalleryId = null;

    this.galleryForm = this.emptyForm();

    this.selectedFile = null;
    this.imagePreview = null;

    this.showForm = true;
    this.cdr.detectChanges();
    this.clearMessages();
  }

  // Open edit form
  openEditForm(item: Gallery): void {

    this.isEditMode = true;
    this.selectedGalleryId = item.galleryID;

    this.galleryForm = {
      title: item.title,
      description: item.description,
      category: item.category,
      isActive: item.isActive
    };

    this.selectedFile = null;
    this.imagePreview = this.getImageUrl(item.imageUrl);

    this.showForm = true;
    this.cdr.detectChanges();
    this.clearMessages();
  }

  // Handle image selection
  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.errorMessage = 'Only JPG, PNG and WEBP images are allowed.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image size cannot exceed 5 MB.';
      input.value = '';
      return;
    }

    this.selectedFile = file;

    this.clearMessages();

    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.cdr.detectChanges();
    };

    reader.readAsDataURL(file);
    
  }

  // Remove selected image preview
  removeSelectedImage(): void {

  this.selectedFile = null;

  const input = document.getElementById(
    'galleryImage'
  ) as HTMLInputElement;

  if (input) {
    input.value = '';
  }

  if (this.isEditMode && this.selectedGalleryId !== null) {

    const existingItem = this.galleryItems.find(
      item => item.galleryID === this.selectedGalleryId
    );

    this.imagePreview = existingItem
      ? this.getImageUrl(existingItem.imageUrl)
      : null;

  } else {
    this.imagePreview = null;
  }

}

  // Close form
  closeForm(): void {

    this.showForm = false;

    this.galleryForm = this.emptyForm();

    this.selectedFile = null;
    this.imagePreview = null;

    this.selectedGalleryId = null;
  }

  // Save gallery item
  saveGalleryItem(): void {

    this.clearMessages();

    if (!this.galleryForm.title.trim()) {
      this.errorMessage = 'Please enter an image title.';
      return;
    }

    if (!this.galleryForm.category.trim()) {
      this.errorMessage = 'Please select a category.';
      return;
    }

    if (!this.isEditMode && !this.selectedFile) {
      this.errorMessage = 'Please select an image.';
      return;
    }

    const formData = new FormData();

    formData.append('Title', this.galleryForm.title.trim());
    formData.append('Description', this.galleryForm.description.trim());
    formData.append('Category', this.galleryForm.category);
    formData.append('IsActive', String(this.galleryForm.isActive));

    if (this.selectedFile) {
      formData.append('ImageFile', this.selectedFile);
    }

    this.isSaving = true;

    if (this.isEditMode && this.selectedGalleryId !== null) {

      this.galleryService.updateGalleryItem(
        this.selectedGalleryId,
        formData
      ).subscribe({

        next: () => {

          this.isSaving = false;

          this.closeForm();

          this.successMessage = 'Gallery item updated successfully.';

          this.loadGalleryItems();
        },

        error: (error) => {

          console.error('Error updating gallery item:', error);

          this.errorMessage =
            error.error?.message || 'Unable to update gallery item.';

          this.isSaving = false;
        }
      });

    } else {

      this.galleryService.addGalleryItem(formData).subscribe({

        next: () => {

          this.isSaving = false;

          this.closeForm();

          this.successMessage = 'Gallery image added successfully.';

          this.loadGalleryItems();
        },

        error: (error) => {

          console.error('Error adding gallery item:', error);

          this.errorMessage =
            error.error?.message || 'Unable to add gallery image.';

          this.isSaving = false;
        }
      });
    }
  }

  // Delete gallery item
  deleteGalleryItem(item: Gallery): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"? This will also delete the image file.`
    );

    if (!confirmed) return;

    this.clearMessages();

    this.galleryService.deleteGalleryItem(item.galleryID).subscribe({

      next: () => {

        this.successMessage = 'Gallery item deleted successfully.';

        this.loadGalleryItems();
      },

      error: (error) => {

        console.error('Error deleting gallery item:', error);

        this.errorMessage =
          error.error?.message || 'Unable to delete gallery item.';
      }
    });
  }

  // Toggle active status
  toggleStatus(item: Gallery): void {

    const formData = new FormData();

    formData.append('Title', item.title);
    formData.append('Description', item.description);
    formData.append('Category', item.category);
    formData.append('IsActive', String(!item.isActive));

    this.galleryService.updateGalleryItem(item.galleryID, formData).subscribe({

      next: () => {

        this.successMessage = item.isActive
          ? 'Gallery item deactivated.'
          : 'Gallery item activated.';

        this.loadGalleryItems();
      },

      error: (error) => {

        console.error('Error updating gallery status:', error);

        this.errorMessage =
          error.error?.message || 'Unable to update gallery status.';
      }
    });
  }

  get totalImages(): number {
    return this.galleryItems.length;
  }

  get activeImages(): number {
    return this.galleryItems.filter(item => item.isActive).length;
  }

  get inactiveImages(): number {
    return this.galleryItems.filter(item => !item.isActive).length;
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
