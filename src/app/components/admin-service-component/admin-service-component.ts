import { Component, OnInit } from '@angular/core';
import { Service } from '../../models/service';
import { ServiceService } from '../../services/service-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceRequest } from '../../models/service-request';
import { ChangeDetectorRef } from '@angular/core';
import { CategoryService } from '../../services/category-service';
import { Category } from '../../models/category';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-service-component',
  styleUrl: './admin-service-component.css',
  templateUrl: './admin-service-component.html',
})
export class AdminServiceComponent implements OnInit {
constructor(
    private serviceApi: ServiceService,
    private categoryApi: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  services: Service[] = [];
  filteredServices: Service[] = [];
  categories: Category[] = [];

  searchTerm = '';

  isLoading = false;
  isLoadingCategories = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  showForm = false;
  isEditMode = false;
  selectedServiceId: number | null = null;

  serviceForm: ServiceRequest = this.emptyForm();

  ngOnInit(): void {
    this.loadCategories();
    this.loadServices();
  }

  private emptyForm(): ServiceRequest {
    return {
      serviceName: '',
      description: '',
      price: 0,
      durationMinutes: 30,
      categoryID: 0,
      isActive: true
    };
  }

  loadCategories(): void {
    this.isLoadingCategories = true;

    this.categoryApi.getActiveCategories().subscribe({
      next: (response) => {
        this.categories = response;
        this.isLoadingCategories = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.errorMessage = 'Unable to load categories. Please try again.';
        this.isLoadingCategories = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadServices(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.serviceApi.getAllServices().subscribe({
      next: (response) => {
        this.services = response;
        this.searchServices();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading services:', error);
        this.errorMessage = 'Unable to load services. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  searchServices(): void {
    const search = this.searchTerm.trim().toLowerCase();

    this.filteredServices = this.services.filter(service =>
      service.serviceName?.toLowerCase().includes(search) ||
      service.description?.toLowerCase().includes(search) ||
      service.categoryName?.toLowerCase().includes(search)
    );
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.selectedServiceId = null;
    this.serviceForm = this.emptyForm();
    this.showForm = true;
    this.clearMessages();
  }

  openEditForm(service: Service): void {
    this.isEditMode = true;
    this.selectedServiceId = service.serviceID;

    this.serviceForm = {
      serviceName: service.serviceName,
      description: service.description || '',
      price: service.price,
      durationMinutes: service.durationMinutes,
      categoryID: service.categoryID,
      isActive: service.isActive
    };

    this.showForm = true;
    this.clearMessages();
  }

  closeForm(): void {
    this.showForm = false;
    this.serviceForm = this.emptyForm();
    this.selectedServiceId = null;
  }

  saveService(): void {
    this.clearMessages();

    if (!this.serviceForm.serviceName.trim()) {
      this.errorMessage = 'Please enter a service name.';
      return;
    }

    if (!this.serviceForm.categoryID || this.serviceForm.categoryID <= 0) {
      this.errorMessage = 'Please select a service category.';
      return;
    }

    if (this.serviceForm.price <= 0) {
      this.errorMessage = 'Please enter a valid service price.';
      return;
    }

    if (this.serviceForm.durationMinutes <= 0) {
      this.errorMessage = 'Please enter a valid service duration.';
      return;
    }

    const request: ServiceRequest = {
      ...this.serviceForm,
      serviceName: this.serviceForm.serviceName.trim(),
      description: this.serviceForm.description.trim(),
      categoryID: Number(this.serviceForm.categoryID)
    };

    this.isSaving = true;

    if (this.isEditMode && this.selectedServiceId !== null) {
      this.serviceApi.updateService(this.selectedServiceId, request).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeForm();
          this.successMessage = 'Service updated successfully.';
          this.loadServices();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error updating service:', error);
          this.errorMessage =
            error.error?.message || 'Unable to update service.';
          this.isSaving = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.serviceApi.addService(request).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeForm();
          this.successMessage = 'Service added successfully.';
          this.loadServices();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error adding service:', error);
          this.errorMessage =
            error.error?.message || 'Unable to add service.';
          this.isSaving = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  deactivateService(service: Service): void {
    if (!service.isActive) return;

    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${service.serviceName}"?`
    );

    if (!confirmed) return;

    this.clearMessages();

    this.serviceApi.deactivateService(service.serviceID).subscribe({
      next: () => {
        this.successMessage = 'Service deactivated successfully.';
        this.loadServices();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deactivating service:', error);
        this.errorMessage =
          error.error?.message || 'Unable to deactivate service.';
        this.cdr.detectChanges();
      }
    });
  }

  get totalServices(): number {
    return this.services.length;
  }

  get activeServices(): number {
    return this.services.filter(service => service.isActive).length;
  }

  get inactiveServices(): number {
    return this.services.filter(service => !service.isActive).length;
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR'
    }).format(price);
  }
}
