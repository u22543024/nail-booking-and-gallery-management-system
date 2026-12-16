import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Register } from '../../models/register';
import { AuthenticationService } from '../../services/authentication-service';
import {ChangeDetectorRef} from '@angular/core';

@Component({
  imports: [CommonModule, FormsModule, RouterModule],
  selector: 'app-register-component',
  styleUrl: './register-component.css',
  templateUrl: './register-component.html',
})
export class RegisterComponent {
   registerData: Register = {
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  };

  showPassword = false;
  showConfirmPassword = false;

  errorMessage = '';
  successMessage = '';
  isLoading = false;


  constructor(
    private authenticationService: AuthenticationService,
    private changeDetectorRef: ChangeDetectorRef
  ) {}

  onRegister(): void {

    this.errorMessage = '';
    this.successMessage = '';
    this.changeDetectorRef.detectChanges();

    // Check whether passwords match.
    if (this.registerData.password !== this.registerData.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    // Prepare the request without confirmPassword.
    const request = {
      fullName: this.registerData.fullName.trim(),
      email: this.registerData.email.trim(),
      phone: this.registerData.phone.trim(),
      password: this.registerData.password
    };

    this.isLoading = true;

    this.authenticationService.register(request).subscribe({

      next: (response) => {
        this.isLoading = false;

        this.successMessage =
          response.message || 'Account created successfully.';

        this.errorMessage = '';

        // Clear the registration form.
        this.registerData = {
          fullName: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: ''
        };
        this.changeDetectorRef.detectChanges();
      },

      error: (error) => {
        this.isLoading = false;

        this.errorMessage =
          error.error?.message ||
          'Something went wrong while creating your account. Please try again.';

        this.successMessage = '';
      }

    });
  }
}

