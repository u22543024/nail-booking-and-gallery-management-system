import { Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Gallery } from '../models/gallery';
import { environment } from '../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class GalleryService {

 constructor(private http: HttpClient) {}

  private apiUrl = `${environment.apiUrl}/Gallery`;

  getAllGalleryItems(): Observable<Gallery[]> {
    return this.http.get<Gallery[]>(this.apiUrl);
  }

  getActiveGalleryItems(): Observable<Gallery[]> {
    return this.http.get<Gallery[]>(`${this.apiUrl}/active`);
  }

  getGalleryItemById(id: number): Observable<Gallery> {
    return this.http.get<Gallery>(`${this.apiUrl}/${id}`);
  }

  addGalleryItem(formData: FormData): Observable<Gallery> {
    return this.http.post<Gallery>(this.apiUrl, formData);
  }

  updateGalleryItem(id: number, formData: FormData): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/${id}`, formData);
  }

  deleteGalleryItem(id: number): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
