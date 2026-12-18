import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthApiResponse } from '../models/auth-api-response';
import { Observable, tap } from 'rxjs';
import { RegisterRequest } from '../models/register-request';
import { Login } from '../models/login';
import { environment } from '../environments/environment.prod';


@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
     private apiUrl = `${environment.apiUrl}/Auth`;

  constructor(private http: HttpClient) {}

  register(request: RegisterRequest): Observable<AuthApiResponse> {
    return this.http.post<AuthApiResponse>(
      `${this.apiUrl}/register`,
      request
    );
  }
  login(request: Login): Observable<AuthApiResponse> {
    return this.http.post<AuthApiResponse>(
      `${this.apiUrl}/login`,
      request
    ).pipe(
      tap((response: AuthApiResponse) => {
        const user = response.data;

        localStorage.setItem('token', user.token);
        localStorage.setItem('userID', user.userID.toString());
        localStorage.setItem('fullName', user.fullName);
        localStorage.setItem('email', user.email);
        localStorage.setItem('role', user.role);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('userID');
    localStorage.removeItem('fullName');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
  }
  forgotPassword(email: string) {
  return this.http.post<{ message: string }>(
    `${environment.apiUrl}/Auth/forgot-password`,
    { email }
  );
}

resetPassword(token: string, newPassword: string) {
  return this.http.post<{ message: string }>(
    `${environment.apiUrl}/Auth/reset-password`,
    { token, newPassword }
  );
}
}
