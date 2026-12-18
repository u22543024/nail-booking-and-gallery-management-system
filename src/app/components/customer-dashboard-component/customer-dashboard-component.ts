import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CustomerAppointment } from '../../models/customer-appointment';
import { CustomerService } from '../../services/customer-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';


@Component({
  imports: [CommonModule,FormsModule,RouterLink],
  selector: 'app-customer-dashboard-component',
  styleUrl: './customer-dashboard-component.css',
  templateUrl: './customer-dashboard-component.html',
})
export class CustomerDashboardComponent implements OnInit{
  customerName = localStorage.getItem('fullName') || 'Customer';

  appointments: CustomerAppointment[] = [];

  isLoading = false;
  errorMessage = '';

  totalBookings = 0;
  upcomingBookings = 0;
  completedBookings = 0;

  nextAppointment: CustomerAppointment | null = null;

  constructor(
    private customerService: CustomerService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.customerService.getMyAppointments().subscribe({
      next: (response) => {
        this.appointments = response || [];

        this.calculateStatistics();

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading customer appointments:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load your appointments.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  calculateStatistics(): void {
    this.totalBookings = this.appointments.length;

    const today = this.getToday();

    const upcoming = this.appointments.filter(appointment => {
      return (
        appointment.appointmentDate >= today &&
        ['pending', 'approved', 'confirmed'].includes(
          appointment.status?.toLowerCase()
        )
      );
    });

    this.upcomingBookings = upcoming.length;

    this.completedBookings = this.appointments.filter(
      appointment => appointment.status?.toLowerCase() === 'completed'
    ).length;

    this.nextAppointment = upcoming
      .sort((a, b) =>
        this.getAppointmentDateTime(a).localeCompare(
          this.getAppointmentDateTime(b)
        )
      )[0] || null;
  }

  getToday(): string {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getAppointmentDateTime(appointment: CustomerAppointment): string {
    return `${appointment.appointmentDate}T${appointment.startTime}`;
  }

  getRecentAppointments(): CustomerAppointment[] {
    return [...this.appointments]
      .sort((a, b) =>
        this.getAppointmentDateTime(b).localeCompare(
          this.getAppointmentDateTime(a)
        )
      )
      .slice(0, 5);
  }

  formatDate(date: string): string {
    if (!date) return '';

    const [year, month, day] = date.substring(0, 10).split('-');

    return `${day}/${month}/${year}`;
  }

  formatTime(time: string): string {
    if (!time) return '';

    return time.substring(0, 5);
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'confirmed':
        return 'status-approved';

      case 'pending':
        return 'status-pending';

      case 'completed':
        return 'status-completed';

      case 'cancelled':
      case 'rejected':
        return 'status-cancelled';

      default:
        return 'status-default';
    }
  }
}

