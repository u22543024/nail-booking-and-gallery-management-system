import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Customer } from '../../models/customer';
import { CustomerAppointment } from '../../models/customer-appointment';
import { CustomerService } from '../../services/customer-service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-customer-component',
  styleUrl: './admin-customer-component.css',
  templateUrl: './admin-customer-component.html',
})
export class AdminCustomerComponent implements OnInit {
  constructor(private customerService: CustomerService, private cdRef: ChangeDetectorRef) {}
   customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  appointments: CustomerAppointment[] = [];

  searchTerm = '';
  selectedCustomer: Customer | null = null;

  isLoading = false;
  isLoadingAppointments = false;

  errorMessage = '';

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.customerService.getAllCustomers().subscribe({
      next: (response) => {
        this.customers = response;
        this.filteredCustomers = response;
        this.isLoading = false;
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.errorMessage = 'Unable to load customers. Please try again.';
        this.isLoading = false;
        this.cdRef.detectChanges();
      }
    });
  }

  searchCustomers(): void {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      this.filteredCustomers = this.customers;
      return;
    }

    this.filteredCustomers = this.customers.filter(customer =>
      customer.fullName?.toLowerCase().includes(search) ||
      customer.email?.toLowerCase().includes(search) ||
      customer.phone?.toLowerCase().includes(search)
    );
  }

  viewBookings(customer: Customer): void {
    this.selectedCustomer = customer;
    this.appointments = [];
    this.isLoadingAppointments = true;

    this.customerService.getCustomerAppointments(customer.customerID).subscribe({
      next: (response) => {
        this.appointments = response;
        this.isLoadingAppointments = false;
      },
      error: (error) => {
        console.error('Error loading customer appointments:', error);
        this.isLoadingAppointments = false;
      }
    });
  }

  closeBookings(): void {
    this.selectedCustomer = null;
    this.appointments = [];
  }

  get totalCustomers(): number {
    return this.customers.length;
  }

  get totalBookings(): number {
    return this.appointments.length;
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'confirmed':
        return 'status-approved';

      case 'pending':
        return 'status-pending';

      case 'rejected':
      case 'cancelled':
        return 'status-cancelled';

      case 'completed':
        return 'status-completed';

      default:
        return 'status-default';
    }
  }

  formatDate(date: string): string {
    if (!date) return '';

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  formatTime(time: string): string {
    return time?.substring(0, 5) ?? '';
  }
}
