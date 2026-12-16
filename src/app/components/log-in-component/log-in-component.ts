import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Login } from '../../models/login';
import { AuthenticationService } from '../../services/authentication-service';


@Component({
  imports: [CommonModule, FormsModule, RouterModule],
  selector: 'app-log-in-component',
  styleUrl: './log-in-component.css',
  templateUrl: './log-in-component.html',
})
export class LogInComponent {
   loginData: Login = {
    email: '',
    password: ''
  };

  showPassword = false;
  errorMessage = '';
  isLoading = false;

  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) {}

  onLogin(): void {
    this.errorMessage = '';

    if (!this.loginData.email.trim() || !this.loginData.password) {
      this.errorMessage = 'Please enter your email address and password.';
      return;
    }

    this.isLoading = true;

    this.authenticationService.login(this.loginData).subscribe({
      next: (response) => {

        const role = response.data.role.toLowerCase();

        if (role === 'admin') {
          this.router.navigate(['/admin/dashboard']);
        }  
        else if (role === 'customer') {
          this.router.navigate(['/customer/dashboard']);
        }
        else {
          this.router.navigate(['/']);
        }

        this.isLoading = false;
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          'Invalid email address or password.';

        this.isLoading = false;
      }
    });
  }
}
