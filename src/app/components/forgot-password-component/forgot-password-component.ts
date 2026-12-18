import { Component } from '@angular/core';
import { AuthenticationService } from '../../services/authentication-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  imports: [CommonModule,FormsModule,RouterModule],
  selector: 'app-forgot-password-component',
  styleUrl: './forgot-password-component.css',
  templateUrl: './forgot-password-component.html',
})
export class ForgotPasswordComponent {
   email = '';
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private authenticationService: AuthenticationService
  ) {}

  sendResetLink(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.email.trim()) {
      this.errorMessage = 'Please enter your email address.';
      return;
    }

    this.isLoading = true;

    this.authenticationService.forgotPassword(this.email.trim()).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          'Unable to process your request. Please try again.';
        this.isLoading = false;
      }
    });
  }
}
