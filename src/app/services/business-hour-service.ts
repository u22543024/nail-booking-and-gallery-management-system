import { Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import { BusinessHour } from '../models/business-hour';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class BusinessHourService {
private apiUrl = `${environment.apiUrl}/BusinessHours`;

  constructor(private http: HttpClient) {}

  getBusinessHours(): Observable<BusinessHour[]> {
    return this.http.get<BusinessHour[]>(this.apiUrl);
  }

  addBusinessHour(businessHour: BusinessHour): Observable<BusinessHour> {
    return this.http.post<BusinessHour>(this.apiUrl, businessHour);
  }

  updateBusinessHour(dayOfWeek: number,businessHour: BusinessHour): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${dayOfWeek}`,
      businessHour
    );
  }
}
