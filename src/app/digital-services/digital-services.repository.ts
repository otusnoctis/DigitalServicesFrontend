import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  CreateDigitalServiceCommand,
  DigitalServiceRecord
} from './digital-service.model';

@Injectable({
  providedIn: 'root'
})
export class DigitalServicesRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.supabase.baseUrl}/${environment.supabase.digitalServicesTable}`;
  private readonly headers = new HttpHeaders({
    apikey: environment.supabase.apiKey,
    Authorization: `Bearer ${environment.supabase.apiKey}`
  });

  getAll(): Observable<DigitalServiceRecord[]> {
    return this.http.get<DigitalServiceRecord[]>(
      `${this.baseUrl}?select=*&order=created_at.desc`,
      {
        headers: this.headers
      }
    );
  }

  create(command: CreateDigitalServiceCommand): Observable<DigitalServiceRecord[]> {
    return this.http.post<DigitalServiceRecord[]>(this.baseUrl, command, {
      headers: this.headers.set('Prefer', 'return=representation')
    });
  }

  updateName(id: string, serviceName: string): Observable<DigitalServiceRecord[]> {
    return this.http.patch<DigitalServiceRecord[]>(
      `${this.baseUrl}?id=eq.${id}`,
      { service_name: serviceName },
      {
        headers: this.headers.set('Prefer', 'return=representation')
      }
    );
  }

  deleteById(id: string): Observable<null> {
    return this.http.delete<null>(`${this.baseUrl}?id=eq.${id}`, {
      headers: this.headers
    });
  }
}
