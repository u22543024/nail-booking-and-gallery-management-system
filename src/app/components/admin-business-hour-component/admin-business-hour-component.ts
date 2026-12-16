import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BusinessHour } from '../../models/business-hour';
import { BusinessHourService } from '../../services/business-hour-service';
import {ChangeDetectorRef} from '@angular/core';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-business-hour-component',
  styleUrl: './admin-business-hour-component.css',
  templateUrl: './admin-business-hour-component.html',
})
export class AdminBusinessHourComponent implements OnInit {
  businessHours: BusinessHour[] = [];

  loading = false;
  saving = false;

  toastVisible = false;
  toastType: 'success' | 'error' = 'success';
  toastMessage = '';

  // .NET DayOfWeek numbering: Sunday = 0, Monday = 1, etc.
  days = [
    { value: 0, name: 'Sunday', shortName: 'SUN' },
    { value: 1, name: 'Monday', shortName: 'MON' },
    { value: 2, name: 'Tuesday', shortName: 'TUE' },
    { value: 3, name: 'Wednesday', shortName: 'WED' },
    { value: 4, name: 'Thursday', shortName: 'THU' },
    { value: 5, name: 'Friday', shortName: 'FRI' },
    { value: 6, name: 'Saturday', shortName: 'SAT' }
  ];

  constructor(
    private businessHourService: BusinessHourService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBusinessHours();
  }

  loadBusinessHours(): void {
    this.loading = true;

    this.businessHourService.getBusinessHours().subscribe({
      next: (response) => {

        // Ensure all seven days appear, even if some records
        // have not yet been created in the database.
        this.businessHours = this.days.map(day => {

          const existing = response.find(
            x => x.dayOfWeek === day.value
          );

          return existing
            ? {
                ...existing,
                openingTime: this.formatTime(existing.openingTime),
                closingTime: this.formatTime(existing.closingTime)
              }
            : {
                businessHourID: 0,
                dayOfWeek: day.value,
                openingTime: '09:00',
                closingTime: '17:00',
                isClosed: day.value === 0
              };
        });

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading business hours:', error);
        this.loading = false;
        this.showToast('error', 'Unable to load business hours.');
      }
    });
  }

  saveBusinessHours(): void {

    if (!this.validateBusinessHours()) {
      return;
    }

    this.saving = true;

    const requests = this.businessHours.map(hour => {

      const payload: BusinessHour = {
        ...hour,
        openingTime: hour.isClosed
          ? '00:00:00'
          : this.toApiTime(hour.openingTime),
        closingTime: hour.isClosed
          ? '00:00:00'
          : this.toApiTime(hour.closingTime)
      };

      return hour.businessHourID === 0
        ? this.businessHourService.addBusinessHour(payload)
        : this.businessHourService.updateBusinessHour(
            hour.dayOfWeek,
            payload
          );
    });

    // Save each day individually using the existing POST/PUT endpoints.
    let completed = 0;
    let failed = false;

    if (requests.length === 0) {
      this.saving = false;
      return;
    }

    requests.forEach(request => {
      request.subscribe({
        next: () => {
          completed++;

          if (completed === requests.length) {
            this.saving = false;
            this.showToast('success', 'Business hours saved successfully.');
            this.loadBusinessHours();
          }
        },
        error: (error) => {
          console.error('Error saving business hours:', error);

          if (!failed) {
            failed = true;
            this.saving = false;
            this.showToast('error', 'Some business hours could not be saved. Please refresh and try again.');
          }
        }
      });
    });
  }

  validateBusinessHours(): boolean {

    for (const hour of this.businessHours) {

      if (hour.isClosed) {
        continue;
      }

      if (!hour.openingTime || !hour.closingTime) {
        this.showToast('error', 'Please enter opening and closing times.');
        return false;
      }

      if (hour.openingTime >= hour.closingTime) {
        const dayName = this.days.find(
          x => x.value === hour.dayOfWeek
        )?.name;

        this.showToast(
          'error',
          `Closing time must be later than opening time on ${dayName}.`
        );

        return false;
      }
    }

    return true;
  }

  toggleClosed(hour: BusinessHour): void {
    hour.isClosed = !hour.isClosed;
  }

  private formatTime(time: string): string {
    return time ? time.substring(0, 5) : '09:00';
  }

  private toApiTime(time: string): string {
    return time.length === 5 ? `${time}:00` : time;
  }

  getDayName(dayOfWeek: number): string {
    return this.days.find(x => x.value === dayOfWeek)?.name ?? '';
  }

  showToast(type: 'success' | 'error', message: string): void {
    this.toastType = type;
    this.toastMessage = message;
    this.toastVisible = true;

    setTimeout(() => {
      this.toastVisible = false;
    }, 4000);
  }
}
