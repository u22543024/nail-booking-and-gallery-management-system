import { Injectable} from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Service } from '../models/service';
import { CreateAppointment } from '../models/create-appointment';
import { WeeklyAvailability } from '../models/weekly-availability';
import { environment } from '../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  
    constructor(private http: HttpClient) {}

  private apiUrl = `${environment.apiUrl}`;

  // Get active salon services.
  getActiveServices(): Observable<Service[]> {
    return this.http.get<Service[]>(
      `${this.apiUrl}/Services/active`
    );
  }

  // Get availability for Monday to Sunday.
  getWeeklyAvailability(
    weekStart: string,
    durationMinutes: number
  ): Observable<WeeklyAvailability[]> {

    const params = new HttpParams()
      .set('weekStart', weekStart)
      .set('durationMinutes', durationMinutes);

    return this.http.get<WeeklyAvailability[]>(
      `${this.apiUrl}/Availability/week`,
      { params }
    );
  }

  // Submit appointment.
  createAppointment(
    appointment: CreateAppointment
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/Appointments`,
      appointment
    );
  }
}
