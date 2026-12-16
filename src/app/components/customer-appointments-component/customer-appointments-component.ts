import { Component } from '@angular/core';
import { CustomerAppointment } from '../../models/customer-appointment';
import { CustomerService } from '../../services/customer-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [CommonModule,FormsModule,RouterModule],
  selector: 'app-customer-appointments-component',
  styleUrl: './customer-appointments-component.css',
  templateUrl: './customer-appointments-component.html',
})
export class CustomerAppointmentsComponent {
  appointments: CustomerAppointment[] = [];

  isLoading = false;
  errorMessage = '';

  selectedFilter = 'All';

  constructor(private customerService: CustomerService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.customerService.getMyAppointments().subscribe({
      next: (response) => {
        this.appointments = response.sort((a, b) => {
          const dateA = new Date(`${a.appointmentDate}T${a.startTime}`).getTime();
          const dateB = new Date(`${b.appointmentDate}T${b.startTime}`).getTime();

          return dateB - dateA;
        });

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading customer appointments:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load your appointments. Please try again.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredAppointments(): CustomerAppointment[] {
    if (this.selectedFilter === 'All') {
      return this.appointments;
    }

    if (this.selectedFilter === 'Upcoming') {
      return this.appointments.filter(a =>
        ['Pending', 'Approved'].includes(a.status) &&
        this.isUpcoming(a)
      );
    }

    if (this.selectedFilter === 'Completed') {
      return this.appointments.filter(a =>
        a.status.toLowerCase() === 'completed'
      );
    }

    if (this.selectedFilter === 'Cancelled') {
      return this.appointments.filter(a =>
        ['cancelled', 'rejected'].includes(a.status.toLowerCase())
      );
    }

    return this.appointments;
  }

  isUpcoming(appointment: CustomerAppointment): boolean {
    const appointmentDateTime = new Date(
      `${appointment.appointmentDate}T${appointment.startTime}`
    );

    return appointmentDateTime >= new Date();
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'status-approved';

      case 'pending':
        return 'status-pending';

      case 'completed':
        return 'status-completed';

      case 'cancelled':
        return 'status-cancelled';

      case 'rejected':
        return 'status-rejected';

      default:
        return 'status-default';
    }
  }

  getTotalAmount(appointment: CustomerAppointment): number {
    return appointment.services?.reduce(
      (total, service) => total + service.priceAtBooking,
      0
    ) ?? 0;
  }

  getTotalDuration(appointment: CustomerAppointment): number {
    return appointment.services?.reduce(
      (total, service) => total + service.durationAtBooking,
      0
    ) ?? 0;
  }

  formatDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  refreshAppointments(): void {
    this.loadAppointments();
  }
  get upcomingCount(): number {
  return this.appointments.filter(a =>
    ['Pending', 'Approved'].includes(a.status) && this.isUpcoming(a)
  ).length;
}

get completedCount(): number {
  return this.appointments.filter(a =>
    a.status.toLowerCase() === 'completed'
  ).length;
}
}
