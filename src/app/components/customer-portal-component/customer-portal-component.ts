import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from '../../services/authentication-service';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule, RouterModule, RouterLink],
  selector: 'app-customer-portal-component',
  styleUrl: './customer-portal-component.css',
  templateUrl: './customer-portal-component.html',
})
export class CustomerPortalComponent implements OnInit {
   isSidebarCollapsed = false;

  customerName = localStorage.getItem('fullName') || 'Customer';

  constructor(
    private router: Router,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit(): void {
  }

  navigationItems = [
    {
      label: 'Dashboard',
      icon: 'bi bi-grid',
      route: '/customer/dashboard'
    },
    {
      label: 'My Appointments',
      icon: 'bi bi-calendar-check',
      route: '/customer/appointments'
    },
    {
      label: 'My Profile',
      icon: 'bi bi-person-circle',
      route: '/customer/profile'
    }
  ];

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  logout(): void {
    this.authenticationService.logout();
    this.router.navigate(['/login']);
  }
}
