import { Injectable } from '@angular/core';
import { AuditLog } from '../models/audit-log';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuditLogService {
    private apiUrl = 'https://localhost:7196/api/AuditLog';

  constructor(private http: HttpClient) {}

  getAllAuditLogs(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.apiUrl);
  }
}
