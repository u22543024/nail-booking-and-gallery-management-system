import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { AuthenticationService } from '../../services/authentication-service';

@Component({
  imports: [CommonModule,RouterModule, RouterLink],
  selector: 'app-admin-component',
  styleUrl: './admin-component.css',
  templateUrl: './admin-component.html',
})
export class AdminComponent implements OnInit {
  isSidebarCollapsed = false;
  constructor(private router: Router, private authenticationService: AuthenticationService) {}

  ngOnInit(): void {
  }

  navigationItems = [
    {
      label: 'Dashboard',
      icon: 'bi bi-grid',
      route: '/admin/dashboard'
    },
    {
      label: 'Appointments',
      icon: 'bi bi-calendar-check',
      route: '/admin/appointments'
    },
    {
      label: 'Customers',
      icon: 'bi bi-people',
      route: '/admin/customers'
    },
    {
      label: 'Services',
      icon: 'bi bi-stars',
      route: '/admin/services'
    },
    {
      label: 'Categories',
      icon: 'bi bi-tags',
      route: '/admin/categories'
    },
    {
      label: 'Gallery',
      icon: 'bi bi-images',
      route: '/admin/gallery'
    },
    {
      label: 'Business Hours',
      icon: 'bi bi-clock',
      route: '/admin/business-hours'
    },
    {
      label: 'Users',
      icon: 'bi bi-person-gear',
      route: '/admin/users'
    },
    {
      label: 'Settings',
      icon: 'bi bi-gear',
      route: '/admin/settings'
    },
    {
      label: 'Audit Logs',
      icon: 'bi bi-clock-history',
      route: '/admin/audit-logs'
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
