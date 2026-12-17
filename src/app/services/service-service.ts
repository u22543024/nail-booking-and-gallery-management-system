import { Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Service } from '../models/service';
import { environment } from '../environments/environment.prod';


@Injectable({
  providedIn: 'root'
})
export class ServiceService {
  
   constructor(private http: HttpClient) {}

  private apiUrl = `${environment.apiUrl}/Services`;

  getAllServices(): Observable<Service[]> {
  return this.http.get<Service[]>(this.apiUrl);
}

getActiveServices(): Observable<Service[]> {
  return this.http.get<Service[]>(`${this.apiUrl}/active`);
}

getServiceById(id: number): Observable<Service> {
  return this.http.get<Service>(`${this.apiUrl}/${id}`);
}

addService(service: Partial<Service>): Observable<Service> {
  return this.http.post<Service>(this.apiUrl, service);
}

updateService(id: number, service: Partial<Service>): Observable<unknown> {
  return this.http.put(`${this.apiUrl}/${id}`, service);
}

deactivateService(id: number): Observable<unknown> {
  return this.http.patch(`${this.apiUrl}/${id}/deactivate`, {});
}
}
