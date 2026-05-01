import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { environment } from '../../environments/environment';
import { DigitalServicesRepository } from './digital-services.repository';

describe('DigitalServicesRepository', () => {
  const baseUrl = `${environment.supabase.baseUrl}/${environment.supabase.digitalServicesTable}`;

  let repository: DigitalServicesRepository;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });

    repository = TestBed.inject(DigitalServicesRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all services ordered by creation date', () => {
    repository.getAll().subscribe();

    const request = httpMock.expectOne(
      `${baseUrl}?select=*&order=created_at.desc`
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('apikey')).toBe(environment.supabase.apiKey);
    expect(request.request.headers.get('Authorization')).toBe(
      `Bearer ${environment.supabase.apiKey}`
    );

    request.flush([]);
  });

  it('should create a service and request a representation back', () => {
    repository.create({ service_name: 'Netflix' }).subscribe();

    const request = httpMock.expectOne(baseUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ service_name: 'Netflix' });
    expect(request.request.headers.get('Prefer')).toBe('return=representation');

    request.flush([]);
  });

  it('should update the service name and request a representation back', () => {
    repository.updateName('service-1', 'Prime Video').subscribe();

    const request = httpMock.expectOne(`${baseUrl}?id=eq.service-1`);

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ service_name: 'Prime Video' });
    expect(request.request.headers.get('Prefer')).toBe('return=representation');

    request.flush([]);
  });

  it('should delete a service by id', () => {
    repository.deleteById('service-1').subscribe();

    const request = httpMock.expectOne(`${baseUrl}?id=eq.service-1`);

    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('apikey')).toBe(environment.supabase.apiKey);

    request.flush(null);
  });
});
