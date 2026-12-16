import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-category-component',
  styleUrl: './admin-category-component.css',
  templateUrl: './admin-category-component.html',
})
export class AdminCategoryComponent implements OnInit {

    constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  categories: Category[] = [];

  searchTerm = '';

  isLoading = false;
  isSaving = false;

  showModal = false;
  isEditMode = false;

  selectedCategoryID: number | null = null;

  categoryForm: Partial<Category> = this.emptyForm();

  errorMessage = '';
  successMessage = '';

  toastVisible = false;
toastType: 'success' | 'error' = 'success';
toastMessage = '';
private toastTimeout: any;


  ngOnInit(): void {
    this.loadCategories();
  }

  private emptyForm(): Partial<Category> {
    return {
      categoryName: '',
      description: '',
      isActive: true
    };
  }

  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getAllCategories().subscribe({
      next: (response) => {
        this.categories = response || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.errorMessage = 'Unable to load categories. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredCategories(): Category[] {
    const search = this.searchTerm.toLowerCase().trim();

    if (!search) {
      return this.categories;
    }

    return this.categories.filter(category =>
      category.categoryName.toLowerCase().includes(search) ||
      (category.description || '').toLowerCase().includes(search)
    );
  }

  get totalCategories(): number {
    return this.categories.length;
  }

  get activeCategories(): number {
    return this.categories.filter(x => x.isActive).length;
  }

  get inactiveCategories(): number {
    return this.categories.filter(x => !x.isActive).length;
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.selectedCategoryID = null;
    this.categoryForm = this.emptyForm();
    this.errorMessage = '';
    this.showModal = true;
  }

  openEditModal(category: Category): void {
    this.isEditMode = true;
    this.selectedCategoryID = category.categoryID;

    this.categoryForm = {
      categoryName: category.categoryName,
      description: category.description,
      isActive: category.isActive
    };

    this.errorMessage = '';
    this.showModal = true;
  }

  closeModal(): void {
    if (this.isSaving) return;

    this.showModal = false;
    this.categoryForm = this.emptyForm();
    this.errorMessage = '';
  }

  saveCategory(): void {
    if (this.isSaving) return;

    const categoryName = this.categoryForm.categoryName?.trim();

    if (!categoryName) {
      this.errorMessage = 'Please enter a category name.';
      return;
    }

    const request: Partial<Category> = {
      categoryName,
      description: this.categoryForm.description?.trim() || ''
    };

    this.isSaving = true;
    this.errorMessage = '';

    if (this.isEditMode && this.selectedCategoryID !== null) {

      this.categoryService.updateCategory(
        this.selectedCategoryID,
        request
      ).subscribe({
        next: () => {
          this.isSaving = false;
          this.showModal = false;
          this.showToast(
            'success',
            this.isEditMode
              ? 'Category updated successfully!'
              : 'Category added successfully!'
          );
          this.loadCategories();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error updating category:', error);
          this.isSaving = false;
             this.showToast(
            'error',
            error.error?.message || 'Unable to update category. Please try again.'
          );
          this.cdr.detectChanges();
        }
      });

    } else {

      this.categoryService.addCategory(request).subscribe({
        next: () => {
          this.isSaving = false;
          this.showModal = false;
          
          this.showToast(
            'success',
            this.isEditMode
              ? 'Category updated successfully!'
              : 'Category added successfully!'
          );
          this.loadCategories();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error adding category:', error);
          this.isSaving = false;
            this.showToast(
            'error',
            error.error?.message || 'Unable to add category. Please try again.'
          );
          this.cdr.detectChanges();
        }
      });
    }
  }

  deactivateCategory(category: Category): void {
    if (!category.isActive) return;

    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${category.categoryName}"?`
    );

    if (!confirmed) return;

    this.categoryService.deactivateCategory(category.categoryID).subscribe({
      next: () => {
        this.showToast(
            'success',
            'Category deactivated successfully.'
          );
        this.loadCategories();
      },
      error: (error) => {
        console.error('Error deactivating category:', error);
          this.showToast(
            'error',
            error.error?.message || 'Unable to deactivate category. Please try again.'
          );

        this.cdr.detectChanges();
      }
    });
  }

 showToast(type: 'success' | 'error', message: string): void {
  this.toastType = type;
  this.toastMessage = message;
  this.toastVisible = true;

  if (this.toastTimeout) {
    clearTimeout(this.toastTimeout);
  }

  this.cdr.detectChanges();

  this.toastTimeout = setTimeout(() => {
    this.toastVisible = false;
    this.cdr.detectChanges();
  }, 4000);
}
}
