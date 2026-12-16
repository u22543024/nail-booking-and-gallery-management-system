import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminService } from '../../services/admin-service';
import { UserService } from '../../services/user-service';
import { CustomerService } from '../../services/customer-service';
import { ServiceService } from '../../services/service-service';

import { User } from '../../models/user';
import { Customer } from '../../models/customer';
import { Service } from '../../models/service';


@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-dashboard-component',
  styleUrl: './admin-dashboard-component.css',
  templateUrl: './admin-dashboard-component.html',
})
export class AdminDashboardComponent implements OnInit {
   appointments: any[] = [];
  users: User[] = [];
  customers: Customer[] = [];
  services: Service[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private adminService: AdminService,
    private userService: UserService,
    private customerService: CustomerService,
    private serviceService: ServiceService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.errorMessage = '';

    let completedRequests = 0;
    const totalRequests = 4;

    const finishRequest = () => {
      completedRequests++;

      if (completedRequests === totalRequests) {
        this.isLoading = false;
        this.cdRef.detectChanges();
      }
    };

    // Load appointments
    this.adminService.getAppointments().subscribe({
      next: (response) => {
        this.appointments = response ?? [];
        finishRequest();
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });

    // Load users
    this.userService.getUsers().subscribe({
      next: (response) => {
        this.users = response ?? [];
        finishRequest();
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });

    // Load customers
    this.customerService.getAllCustomers().subscribe({
      next: (response) => {
        this.customers = response ?? [];
        finishRequest();
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });

    // Load services
    this.serviceService.getAllServices().subscribe({
      next: (response) => {
        this.services = response ?? [];
        finishRequest();
      },
      error: (error) => {
        console.error('Error loading services:', error);
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });
  }

  // Appointment statistics
  get totalAppointments(): number {
    return this.appointments.length;
  }

  get pendingAppointments(): number {
    return this.appointments.filter(a => a.status === 'Pending').length;
  }

  get confirmedAppointments(): number {
    return this.appointments.filter(a => a.status === 'Confirmed').length;
  }

  get completedAppointments(): number {
    return this.appointments.filter(a => a.status === 'Completed').length;
  }

  // User statistics
  get totalUsers(): number {
    return this.users.length;
  }

  get activeUsers(): number {
    return this.users.filter(u => u.isActive).length;
  }

  get inactiveUsers(): number {
    return this.users.filter(u => !u.isActive).length;
  }

  // Customer statistics
  get totalCustomers(): number {
    return this.customers.length;
  }

  // Service statistics
  get totalServices(): number {
    return this.services.length;
  }

  get activeServices(): number {
    return this.services.filter(s => s.isActive).length;
  }

  get inactiveServices(): number {
    return this.services.filter(s => !s.isActive).length;
  }

  // Upcoming appointments
  get upcomingAppointments(): any[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.appointments
      .filter(a => {
        const appointmentDate = new Date(`${a.appointmentDate}T00:00:00`);

        return appointmentDate >= today &&
          a.status !== 'Cancelled' &&
          a.status !== 'Completed' &&
          a.status !== 'Rejected';
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.appointmentDate}T${a.startTime}`);
        const dateB = new Date(`${b.appointmentDate}T${b.startTime}`);

        return dateA.getTime() - dateB.getTime();
      })
      .slice(0, 5);
  }

  getAppointmentTotal(appointment: any): number {
    return (appointment.services ?? []).reduce(
      (total: number, service: any) =>
        total + Number(service.priceAtBooking ?? 0),
      0
    );
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending': return 'status-pending';
      case 'Confirmed': return 'status-confirmed';
      case 'Completed': return 'status-completed';
      case 'Cancelled': return 'status-cancelled';
      default: return '';
    }
  }
}

