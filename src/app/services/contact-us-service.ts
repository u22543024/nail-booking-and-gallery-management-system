import { Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import { ContactMessage } from '../models/contact-message';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class ContactUsService {
    private apiUrl = `${environment.apiUrl}/ContactUs`;

  constructor(private http: HttpClient) {}

  sendMessage(request: ContactMessage): Observable<any> {
    return this.http.post(`${this.apiUrl}/send`, request);
  }
}
