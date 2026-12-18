import { CommonModule } from '@angular/common';
import { Component, OnInit,ChangeDetectorRef} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { WeekDay } from '../../models/week-day';
import { CreateAppointment } from '../../models/create-appointment';
import { Service } from '../../models/service';
import { BookingService } from '../../services/booking-service';
import { WeeklyAvailability } from '../../models/weekly-availability';
import { forkJoin } from 'rxjs';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-booking-appointment-component',
  styleUrl: './booking-appointment-component.css',
  templateUrl: './booking-appointment-component.html',
})
export class BookingAppointmentComponent implements OnInit {

  constructor(
    private bookingApi: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

  currentWeek = new Date();

  selectedDate = '';
  selectedTime = '';
  selectedServiceId: number | null = null;

  customer = {
    fullName: '',
    email: '',
    phone: '',
    notes: ''
  };

  // Services retrieved from the backend
  services: Service[] = [];

  // Selected services
  addedServices: Service[] = [];

  // Weekly availability retrieved from the backend
  weeklyAvailability: WeeklyAvailability[] = [];

  isLoadingServices = false;
  isLoadingSlots = false;
  isSubmitting = false;

  errorMessage = '';
  successMessage = '';
  bookingStep = 1;
  // Calendar view
activeView: 'quick' | 'calendar' = 'quick';

currentMonth = new Date();
monthlyAvailability: WeeklyAvailability[] = [];

isLoadingCalendar = false;

calendarWeekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  ngOnInit(): void {
    this.loadServices();
    this.loadWeeklyAvailability();
    this.cdr.detectChanges();
  }

  // Load active services
  loadServices(): void {
    this.isLoadingServices = true;
    this.errorMessage = '';

    this.bookingApi.getActiveServices().subscribe({
      next: (response) => {
        this.services = response;
        this.isLoadingServices = false;
      },
      error: (error) => {
        console.error('Failed to load services:', error);

        this.errorMessage =
          'Unable to load nail services. Please try again later.';

        this.isLoadingServices = false;
      }
    });
  }

  // Calculate total service duration
  get totalDuration(): number {
    return this.addedServices.reduce(
      (total, service) => total + service.durationMinutes,
      0
    );
  }

  // Use 30 minutes initially, then the combined service duration
  get availabilityDuration(): number {
    return this.totalDuration > 0 ? this.totalDuration : 30;
  }

  // Calculate total service price
  get totalPrice(): number {
    return this.addedServices.reduce(
      (total, service) => total + service.price,
      0
    );
  }

  // Calculate appointment end time
  get endTime(): string {
    if (!this.selectedTime || this.addedServices.length === 0) {
      return '';
    }

    const [hours, minutes] = this.selectedTime
      .split(':')
      .map(Number);

    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + this.totalDuration;

    const endHours = Math.floor(endMinutes / 60);
    const remainingMinutes = endMinutes % 60;

    return `${String(endHours).padStart(2, '0')}:${String(
      remainingMinutes
    ).padStart(2, '0')}`;
  }

  // Load weekly availability
  loadWeeklyAvailability(): void {
    this.isLoadingSlots = true;
    this.cdr.detectChanges();

    const weekStart = this.getMonday(this.currentWeek);

    this.bookingApi.getWeeklyAvailability(
      weekStart,
      this.availabilityDuration
    ).subscribe({
      next: (availability) => {
        this.weeklyAvailability = availability;

        this.isLoadingSlots = false;

        // Check whether the previously selected time is still available
        if (this.selectedDate && this.selectedTime) {
          const stillAvailable = this.isSlotAvailable(
            this.selectedDate,
            this.selectedTime
          );

          if (!stillAvailable) {
            this.selectedTime = '';
            this.errorMessage =
              'The selected time is no longer available for the selected services. Please choose another time.';
          }
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to load weekly availability:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to retrieve weekly appointment availability.';

        this.weeklyAvailability = [];
        this.isLoadingSlots = false;

        this.cdr.detectChanges();
      }
    });
  }

  // Get Monday of the currently selected week
  private getMonday(date: Date): string {
    const monday = new Date(date);
    const day = monday.getDay();

    monday.setDate(
      monday.getDate() - (day === 0 ? 6 : day - 1)
    );

    return this.toDateKey(monday);
  }

  // Calculate the days of the current week
  get weekDays(): WeekDay[] {
    const monday = new Date(this.currentWeek);
    const day = monday.getDay();

    monday.setDate(
      monday.getDate() - (day === 0 ? 6 : day - 1)
    );

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      return {
        date,
        dateKey: this.toDateKey(date),
        label: date.toLocaleDateString('en-ZA', {
          weekday: 'short',
          day: '2-digit',
          month: 'short'
        }),
        isWeekend: index >= 5
      };
    });
  }

  // Display current week
  get weekLabel(): string {
    const days = this.weekDays;

    return `Week of ${days[0].date.toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })}`;
  }

  // Get availability information for a particular day
  getDayAvailability(date: string): WeeklyAvailability | undefined {
    return this.weeklyAvailability.find(
      day => day.date === date
    );
  }

  // Get availability slots for a particular day
  getDaySlots(date: string) {
    return this.getDayAvailability(date)?.slots ?? [];
  }

  // Check if a particular day is closed
  isDayClosed(date: string): boolean {
    return this.getDayAvailability(date)?.isClosed ?? false;
  }

  // Check whether a time slot can be selected
  isSlotAvailable(date: string, time: string): boolean {
    const day = this.getDayAvailability(date);

    if (!day || day.isClosed || this.isPast(date)) {
      return false;
    }

    const slot = day.slots.find(
      item => item.startTime.substring(0, 5) === time.substring(0, 5)
    );

    return slot?.isSelectable === true &&
           slot.status === 'Available';
  }

  // Select a calendar slot
  selectSlot(date: string, time: string): void {
    if (!this.isSlotAvailable(date, time)) {
      return;
    }

    this.selectedDate = date;
    this.selectedTime = time.substring(0, 5);

    this.errorMessage = '';
    this.successMessage = '';
  }

  // Check whether a slot is selected
  isSelected(date: string, time: string): boolean {
    return this.selectedDate === date &&
           this.selectedTime === time.substring(0, 5);
  }

  // Check whether a date is in the past
  isPast(date: string): boolean {
    return date < this.todayKey();
  }

  // Handle date selection from another date control, if used
  onCalendarDateSelected(date: string): void {
    if (this.isPast(date)) {
      return;
    }

    this.selectedDate = date;
    this.selectedTime = '';
  }
  // Toast notification
toastVisible = false;
toastType: 'success' | 'error' = 'success';
toastMessage = '';

showToast(type: 'success' | 'error', message: string): void {
  this.toastType = type;
  this.toastMessage = message;
  this.toastVisible = true;

  setTimeout(() => {
    this.toastVisible = false;
  }, 4000);
}

closeToast(): void {
  this.toastVisible = false;
}
  // Reload availability when date changes
  onDateChange(): void {
    this.selectedTime = '';
    this.loadWeeklyAvailability();
  }

  // Navigate to previous week
  previousWeek(): void {
    const date = new Date(this.currentWeek);
    date.setDate(date.getDate() - 7);

    this.currentWeek = date;
    this.selectedDate = '';
    this.selectedTime = '';

    this.errorMessage = '';
    this.loadWeeklyAvailability();
  }

  // Navigate to next week
  nextWeek(): void {
    const date = new Date(this.currentWeek);
    date.setDate(date.getDate() + 7);

    this.currentWeek = date;
    this.selectedDate = '';
    this.selectedTime = '';

    this.errorMessage = '';
    this.loadWeeklyAvailability();
  }

  // Add a service to the booking
  addService(): void {

  if (this.selectedServiceId === null) {
    return;
  }

  const service = this.services.find(
    s => s.serviceID === this.selectedServiceId
  );

  if (!service) {
    return;
  }

  this.addedServices.push(service);
  this.selectedServiceId = null;

  this.loadWeeklyAvailability();

  if (this.activeView === 'calendar') {
    this.loadMonthlyAvailability();
  }
}

// Remove service from booking
removeService(index: number): void {

  this.addedServices.splice(index, 1);

  this.loadWeeklyAvailability();

  if (this.activeView === 'calendar') {
    this.loadMonthlyAvailability();
  }
}
  // addService(): void {
  //   if (this.selectedServiceId === null) {
  //     return;
  //   }

  //   const service = this.services.find(
  //     s => s.serviceID === this.selectedServiceId
  //   );

  //   if (!service) {
  //     return;
  //   }

  //   this.addedServices.push(service);
  //   this.selectedServiceId = null;

  //   this.loadWeeklyAvailability();
  // }

  // // Remove service from booking
  // removeService(index: number): void {
  //   this.addedServices.splice(index, 1);

  //   this.loadWeeklyAvailability();
  // }

  // Submit appointment
  // STEP 1: Validate details and move to confirmation
continueToConfirmation(): void {
  this.errorMessage = '';
  this.successMessage = '';

  if (
    !this.customer.fullName.trim() ||
    !this.customer.email.trim() ||
    !this.customer.phone.trim() ||
    !this.selectedDate ||
    !this.selectedTime ||
    this.addedServices.length === 0
  ) {
     this.showToast(
      'error',
      'Please complete your details, select a date and time, and add at least one service.'
    );
    return;
  }

  if (this.isPast(this.selectedDate)) {
       this.showToast(
      'error',
      'You cannot book an appointment in the past.'
       );
    return;
  }

  if (!this.isSlotAvailable(this.selectedDate, this.selectedTime)) {
       this.showToast(
      'error',
      'The selected appointment time is no longer available. Please select another time.'
       );
    return;
  }

  // Move to the confirmation screen without saving
  this.bookingStep = 2;
  this.errorMessage = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Return to the booking details
goBackToDetails(): void {
  this.bookingStep = 1;
  this.errorMessage = '';
}

// STEP 2: Submit the confirmed appointment
confirmBooking(): void {
  this.errorMessage = '';

  // Check availability again before submitting
  if (!this.isSlotAvailable(this.selectedDate, this.selectedTime)) {
    this.showToast(
      'error',
      'This appointment time is no longer available. Please go back and select another time.'
    );
    return;
  }

  const booking: CreateAppointment = {
    fullName: this.customer.fullName.trim(),
    email: this.customer.email.trim(),
    phone: this.customer.phone.trim(),
    appointmentDate: this.selectedDate,
    startTime: `${this.selectedTime}:00`,
    notes: this.customer.notes.trim(),
    serviceIDs: this.addedServices.map(
      service => service.serviceID
    )
  };

  this.isSubmitting = true;

  this.bookingApi.createAppointment(booking).subscribe({
    next: (response) => {
      console.log('Appointment created:', response);

      this.isSubmitting = false;
       this.showToast(
      'success',
        'Your appointment request has been submitted successfully!'
      );

      this.resetBooking();
      this.loadWeeklyAvailability();

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    error: (error) => {
  console.error('Booking failed:', error);

  const message =
    error?.error?.message ||
    error?.error?.title ||
    'Unable to submit your appointment. Please try again.';

  this.isSubmitting = false;

  this.showToast('error', message);

  this.cdr.detectChanges();
}
  });
}
get formattedSelectedDate(): string {
  if (!this.selectedDate) {
    return '';
  }

  return new Date(`${this.selectedDate}T12:00:00`).toLocaleDateString(
    'en-ZA',
    {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }
  );
}

  // submitBooking(): void {
  //   this.errorMessage = '';
  //   this.successMessage = '';

  //   if (
  //     !this.customer.fullName.trim() ||
  //     !this.customer.email.trim() ||
  //     !this.customer.phone.trim() ||
  //     !this.selectedDate ||
  //     !this.selectedTime ||
  //     this.addedServices.length === 0
  //   ) {
  //     this.errorMessage =
  //       'Please complete your details, select a date and time, and add at least one service.';

  //     return;
  //   }

  //   if (this.isPast(this.selectedDate)) {
  //     this.errorMessage =
  //       'You cannot book an appointment in the past.';
  //     return;
  //   }

  //   // Confirm the selected time is still available
  //   if (!this.isSlotAvailable(this.selectedDate, this.selectedTime)) {
  //     this.errorMessage =
  //       'The selected appointment time is no longer available. Please select another time.';
  //     return;
  //   }

  //   const booking: CreateAppointment = {
  //     fullName: this.customer.fullName.trim(),
  //     email: this.customer.email.trim(),
  //     phone: this.customer.phone.trim(),
  //     appointmentDate: this.selectedDate,
  //     startTime: `${this.selectedTime}:00`,
  //     notes: this.customer.notes.trim(),
  //     serviceIDs: this.addedServices.map(
  //       service => service.serviceID
  //     )
  //   };

  //   this.isSubmitting = true;

  //   this.bookingApi.createAppointment(booking).subscribe({
  //     next: (response) => {
  //       console.log('Appointment created:', response);

  //       this.successMessage =
  //         'Your appointment request has been submitted successfully!';

  //       this.isSubmitting = false;

  //       this.resetBooking();
  //       this.loadWeeklyAvailability();

  //     },
  //     error: (error) => {
  //       console.error('Booking failed:', error);

  //       this.errorMessage =
  //         error.error?.message ||
  //         error.error?.title ||
  //         'Unable to submit your appointment. Please try again.';

  //       this.isSubmitting = false;
  //     }
  //   });
  // }

  // Reset booking form
  resetBooking(): void {
    this.customer = {
      fullName: '',
      email: '',
      phone: '',
      notes: ''
    };

    this.selectedDate = '';
    this.selectedTime = '';
    this.selectedServiceId = null;

    this.addedServices = [];
    this.weeklyAvailability = [];
  }

  // Today's date in yyyy-MM-dd format
  todayKey(): string {
    return this.toDateKey(new Date());
  }

  // Convert Date to yyyy-MM-dd
  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Display the current calendar month
get monthLabel(): string {
  return this.currentMonth.toLocaleDateString('en-ZA', {
    month: 'long',
    year: 'numeric'
  });
}

// Build a 6-week calendar grid, starting on Monday
get calendarDays(): {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
}[] {

  const firstDay = new Date(
    this.currentMonth.getFullYear(),
    this.currentMonth.getMonth(),
    1
  );

  const startDate = new Date(firstDay);
  const offset = (firstDay.getDay() + 6) % 7;

  startDate.setDate(firstDay.getDate() - offset);

  return Array.from({ length: 42 }, (_, index) => {

    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);

    return {
      date,
      dateKey: this.toDateKey(date),
      dayNumber: date.getDate(),
      isCurrentMonth:
        date.getMonth() === this.currentMonth.getMonth()
    };
  });
}

// Load availability for every week displayed in the month
loadMonthlyAvailability(): void {

  this.isLoadingCalendar = true;

  const firstDay = new Date(
    this.currentMonth.getFullYear(),
    this.currentMonth.getMonth(),
    1
  );

  const lastDay = new Date(
    this.currentMonth.getFullYear(),
    this.currentMonth.getMonth() + 1,
    0
  );

  const firstMonday = this.getMondayDate(firstDay);
  const lastMonday = this.getMondayDate(lastDay);

  const weekRequests = [];

  const weekStart = new Date(firstMonday);

  while (weekStart <= lastMonday) {

    weekRequests.push(
      this.bookingApi.getWeeklyAvailability(
        this.toDateKey(weekStart),
        this.availabilityDuration
      )
    );

    weekStart.setDate(weekStart.getDate() + 7);
  }

  forkJoin(weekRequests).subscribe({

    next: (responses) => {

      this.monthlyAvailability = responses.flat();

      this.isLoadingCalendar = false;
      this.cdr.detectChanges();
    },

    error: (error) => {

      console.error('Failed to load monthly availability:', error);

      this.monthlyAvailability = [];
      this.isLoadingCalendar = false;

      this.errorMessage =
        'Unable to load calendar availability. Please try again.';

      this.cdr.detectChanges();
    }
  });
}

// Get Monday for a particular date
private getMondayDate(date: Date): Date {

  const monday = new Date(date);
  const day = monday.getDay();

  monday.setDate(
    monday.getDate() - (day === 0 ? 6 : day - 1)
  );

  monday.setHours(12, 0, 0, 0);

  return monday;
}

// Get availability for a calendar date
getCalendarDayAvailability(date: string): WeeklyAvailability | undefined {

  return this.monthlyAvailability.find(
    day => day.date === date
  );
}

// Check whether a calendar date is today
isToday(date: string): boolean {
  return date === this.todayKey();
}

// Determine the availability status of a calendar date
getCalendarStatus(date: string): string {

  if (this.isPast(date)) {
    return 'past';
  }

  const day = this.getCalendarDayAvailability(date);

  if (!day) {
    return 'unavailable';
  }

  if (day.isClosed) {
    return 'closed';
  }

  const availableSlots = day.slots.filter(
    slot =>
      slot.status === 'Available' &&
      slot.isSelectable
  );

  if (availableSlots.length > 0) {
    return 'available';
  }

  const bookedSlots = day.slots.filter(
    slot => slot.status === 'Booked'
  );

  if (bookedSlots.length > 0) {
    return 'booked';
  }

  return 'unavailable';
}

// Check if a calendar date can be selected
isCalendarDateDisabled(date: string): boolean {

  return this.isLoadingCalendar ||
         this.getCalendarStatus(date) !== 'available';
}

// Select a date from the monthly calendar
selectCalendarDate(date: string): void {

  if (this.isCalendarDateDisabled(date)) {
    return;
  }

  this.selectedDate = date;
  this.selectedTime = '';

  // Keep Quick View aligned with the selected date's week
  this.currentWeek = new Date(`${date}T12:00:00`);

  this.errorMessage = '';
  this.successMessage = '';

  this.loadWeeklyAvailability();
}

// Navigate to previous month
previousMonth(): void {

  const previous = new Date(
    this.currentMonth.getFullYear(),
    this.currentMonth.getMonth() - 1,
    1
  );

  const today = new Date();

  if (
    previous.getFullYear() < today.getFullYear() ||
    (
      previous.getFullYear() === today.getFullYear() &&
      previous.getMonth() < today.getMonth()
    )
  ) {
    return;
  }

  this.currentMonth = previous;
  this.loadMonthlyAvailability();
}

// Navigate to next month
nextMonth(): void {

  this.currentMonth = new Date(
    this.currentMonth.getFullYear(),
    this.currentMonth.getMonth() + 1,
    1
  );

  this.loadMonthlyAvailability();
}

// Check whether the previous month button should be disabled
get isPreviousMonthDisabled(): boolean {

  const today = new Date();

  return (
    this.currentMonth.getFullYear() === today.getFullYear() &&
    this.currentMonth.getMonth() === today.getMonth()
  );
}

// Switch between Quick View and Calendar
switchView(view: 'quick' | 'calendar'): void {

  this.activeView = view;

  if (view === 'calendar') {

    this.currentMonth = new Date(this.currentWeek);

    this.loadMonthlyAvailability();

  } else {

    this.loadWeeklyAvailability();
  }
}
  
}