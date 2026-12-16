import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin-service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-appointment-component',
  styleUrl: './admin-appointment-component.css',
  templateUrl: './admin-appointment-component.html',
})
export class AdminAppointmentComponent implements OnInit {
    searchTerm = '';
    selectedStatus = 'All';
    services: any[] = [];
    appointments: any[] = [];
    selectedAppointment: any | null = null;
  
    isLoading = false;
    errorMessage = '';
  
    constructor(private adminService: AdminService, private cdRef: ChangeDetectorRef) {}
  
    ngOnInit(): void {
      this.loadAppointments();
    }
  
    // Load appointments from the API
    loadAppointments(): void {
      this.isLoading = true;
      this.errorMessage = '';
  
      this.adminService.getAppointments().subscribe({
        next: (response) => {
          this.appointments = response;
          this.isLoading = false;
          this.cdRef.detectChanges();
        },
        error: (error) => {
          console.error('Error loading appointments:', error);
          this.errorMessage = 'Unable to load appointments. Please try again.';
          this.isLoading = false;
          this.cdRef.detectChanges();
        }
      });
    }
  
    // Search and filter appointments
    get filteredAppointments(): any[] {
      return this.appointments.filter(appointment => {
  
        const search = this.searchTerm.toLowerCase();
  
        const matchesSearch =
          appointment.fullName?.toLowerCase().includes(search) ||
        (appointment.services ?? []).some((service: any) =>
        (service.serviceName ?? '').toLowerCase().includes(search)) ||
          appointment.email?.toLowerCase().includes(search);
  
        const matchesStatus =
          this.selectedStatus === 'All' ||
          appointment.status === this.selectedStatus;
  
        return matchesSearch && matchesStatus;
      });
    }
  
    // Appointment summary cards
    get totalAppointments(): number {
      return this.appointments.length;
    }
    getAppointmentTotal(appointment: any): number {
  return (appointment.services ?? []).reduce(
    (total: number, service: any) =>
      total + Number(service.priceAtBooking ?? 0),
    0
  );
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
  
    // Open appointment details
    viewAppointment(appointment: any): void {
      this.selectedAppointment = appointment;
    }
  
    // Close appointment details
    closeDetails(): void {
      this.selectedAppointment = null;
    }
  
    // Update appointment status (local UI only for now)
    updateStatus(appointment: any, status: string): void {
      appointment.status = status;
    }
  
    // Refresh appointments
    refreshAppointments(): void {
      this.loadAppointments();
    }
  
    // Apply CSS class according to appointment status
    getStatusClass(status: string): string {
      switch (status) {
        case 'Pending':
          return 'status-pending';
  
        case 'Confirmed':
          return 'status-confirmed';
  
        case 'Completed':
          return 'status-completed';
  
        case 'Cancelled':
          return 'status-cancelled';
  
        default:
          return '';
      }
    }
}
