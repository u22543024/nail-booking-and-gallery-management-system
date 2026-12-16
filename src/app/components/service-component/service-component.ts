import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Service } from '../../models/service';
import { BookingService } from '../../services/booking-service';
import{ChangeDetectorRef} from '@angular/core';

@Component({
  imports: [CommonModule, RouterModule],
  selector: 'app-service-component',
  styleUrl: './service-component.css',
  templateUrl: './service-component.html',
})
export class ServiceComponent implements OnInit {
  services: Service[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(private bookingservice: BookingService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadServices();
  }

  loadServices(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.bookingservice.getActiveServices().subscribe({
      next: (response) => {
        this.services = response.filter(service => service.isActive);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading services:', error);
        this.errorMessage = 'Unable to load services. Please try again later.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
