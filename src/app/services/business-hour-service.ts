import { Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import { BusinessHour } from '../models/business-hour';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class BusinessHourService {
private apiUrl = 'https://localhost:7196/api/BusinessHours';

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
