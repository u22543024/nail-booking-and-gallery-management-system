import { Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CustomerAppointment } from '../models/customer-appointment';
import { Observable } from 'rxjs';
import { Customer } from '../models/customer';
import { UpdateCustomerProfileRequest } from '../models/customer-profile';
import { environment } from '../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
   constructor(private http: HttpClient) {}
     private apiUrl = `${environment.apiUrl}/Customers`;

  getAllCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(this.apiUrl);
  }

  searchCustomers(search: string): Observable<Customer[]> {
    return this.http.get<Customer[]>(
      `${this.apiUrl}/search?search=${encodeURIComponent(search)}`
    );
  }

  getCustomerById(customerId: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.apiUrl}/${customerId}`);
  }

  getCustomerAppointments(customerId: number): Observable<CustomerAppointment[]> {
    return this.http.get<CustomerAppointment[]>(
      `${this.apiUrl}/${customerId}/appointments`
    );
  }

  getMyProfile(): Observable<Customer> {
    return this.http.get<Customer>(
      `${this.apiUrl}/my-profile`
    );
  }

  getMyAppointments(): Observable<CustomerAppointment[]> {
    return this.http.get<CustomerAppointment[]>(
      `${this.apiUrl}/my-appointments`
    );
  }

updateMyProfile(request: UpdateCustomerProfileRequest): Observable<any> {
  return this.http.put(`${this.apiUrl}/my-profile`, request);
}
}