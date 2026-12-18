import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AuthenticationService } from '../../services/authentication-service';

@Component({
  imports: [CommonModule, FormsModule, RouterModule],
  selector: 'app-reset-password-component',
  styleUrl: './reset-password-component.css',
  templateUrl: './reset-password-component.html',
})
export class ResetPasswordComponent {
    token = '';
  newPassword = '';
  confirmPassword = '';

  isLoading = false;
  isResetSuccessful = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';

    if (!this.token) {
      this.errorMessage =
        'This password reset link is invalid. Please request a new one.';
    }
  }

  resetPassword(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.token) {
      this.errorMessage = 'Invalid password reset link.';
      return;
    }

    if (this.newPassword.length < 8) {
      this.errorMessage = 'Your password must contain at least 8 characters.';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'Your passwords do not match.';
      return;
    }

    this.isLoading = true;

    this.authenticationService.resetPassword(
      this.token,
      this.newPassword
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.isResetSuccessful = true;
        this.isLoading = false;

        this.newPassword = '';
        this.confirmPassword = '';
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          'Unable to reset your password. Please request a new link.';
        this.isLoading = false;
      }
    });
  }
}
