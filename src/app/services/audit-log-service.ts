import { Injectable } from '@angular/core';
import { AuditLog } from '../models/audit-log';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class AuditLogService {
    private apiUrl = `${environment.apiUrl}/AuditLog`;

  constructor(private http: HttpClient) {}

  getAllAuditLogs(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.apiUrl);
  }
}
