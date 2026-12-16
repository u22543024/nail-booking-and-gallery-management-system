import { Component } from '@angular/core';
import { CustomerProfile, UpdateCustomerProfileRequest } from '../../models/customer-profile';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer-service';
import {ChangeDetectorRef} from '@angular/core';

@Component({
  imports: [CommonModule,FormsModule],
  selector: 'app-customer-profile-component',
  styleUrl: './customer-profile-component.css',
  templateUrl: './customer-profile-component.html',
})
export class CustomerProfileComponent {
  profile: CustomerProfile = {
    fullName: '',
    email: '',
    phone: ''
  };

  isLoading = false;
  isSaving = false;

  toastVisible = false;
  toastType: 'success' | 'error' = 'success';
  toastMessage = '';

  constructor(private customerService: CustomerService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadProfile();
    this.cdr.detectChanges(); 
  }

  loadProfile(): void {
    this.isLoading = true;

    this.customerService.getMyProfile().subscribe({
      next: (response: CustomerProfile) => {
        this.profile = {
          customerID: response.customerID,
          userID: response.userID,
          fullName: response.fullName ?? '',
          email: response.email ?? '',
          phone: response.phone ?? ''
        };

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading customer profile:', error);

        this.isLoading = false;

        this.showToast(
          'error',
          error.error?.message || 'Unable to load your profile.'
        );
      }
    });
  }

  saveProfile(): void {
    if (!this.profile.fullName.trim() ||
        !this.profile.email.trim() ||
        !this.profile.phone.trim()) {

      this.showToast('error', 'Please complete all required fields.');
      return;
    }

    const request: UpdateCustomerProfileRequest = {
      fullName: this.profile.fullName.trim(),
      email: this.profile.email.trim(),
      phone: this.profile.phone.trim()
    };

    this.isSaving = true;

    this.customerService.updateMyProfile(request).subscribe({
      next: (response) => {
        this.isSaving = false;

        // Update the displayed profile with the saved values.
        if (response?.fullName) {
          this.profile.fullName = response.fullName;
        }

        if (response?.email) {
          this.profile.email = response.email;
        }

        if (response?.phone) {
          this.profile.phone = response.phone;
        }

        localStorage.setItem('fullName', this.profile.fullName);
        localStorage.setItem('email', this.profile.email);

        this.showToast(
          'success',
          response?.message || 'Your profile has been updated successfully.'
        );
      },
      error: (error) => {
        console.error('Error updating customer profile:', error);

        this.isSaving = false;

        this.showToast(
          'error',
          error.error?.message || 'Unable to update your profile. Please try again.'
        );
      }
    });
  }

  showToast(type: 'success' | 'error', message: string): void {
    this.toastType = type;
    this.toastMessage = message;
    this.toastVisible = true;

    setTimeout(() => {
      this.toastVisible = false;
    }, 4000);
  }
}
