import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { App } from './app';
import { DigitalServicesRepository } from './digital-services/digital-services.repository';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: DigitalServicesRepository,
          useValue: {
            getAll: () => of([]),
            create: () => of([]),
            updateName: () => of([]),
            deleteById: () => of(null)
          }
        }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Control basico de suscripciones');
  });
});
