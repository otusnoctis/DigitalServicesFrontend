import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { App } from './app';
import { DigitalServiceRecord } from './digital-services/digital-service.model';
import { DigitalServicesRepository } from './digital-services/digital-services.repository';

describe('App', () => {
  const servicesFixture: DigitalServiceRecord[] = [
    {
      id: 'service-1',
      created_at: '2026-05-01T16:00:00.000Z',
      service_name: 'Netflix'
    }
  ];

  let repository: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    updateName: ReturnType<typeof vi.fn>;
    deleteById: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    repository = {
      getAll: vi.fn().mockReturnValue(of([])),
      create: vi.fn().mockReturnValue(of([])),
      updateName: vi.fn().mockReturnValue(of([])),
      deleteById: vi.fn().mockReturnValue(of(null))
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: DigitalServicesRepository,
          useValue: repository
        }
      ]
    }).compileComponents();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance as any;
    fixture.detectChanges();

    return { fixture, component };
  }

  it('should create the app', () => {
    const { component } = createComponent();
    expect(component).toBeTruthy();
  });

  it('should render title', () => {
    const { fixture } = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Control basico de suscripciones'
    );
  });

  it('should load services on init', () => {
    repository.getAll.mockReturnValue(of(servicesFixture));

    const { component } = createComponent();

    expect(repository.getAll).toHaveBeenCalledTimes(1);
    expect(component.services()).toEqual(servicesFixture);
    expect(component.isLoading()).toBe(false);
  });

  it('should show an error when initial load fails', () => {
    repository.getAll.mockReturnValue(
      throwError(() => new Error('supabase unavailable'))
    );

    const { component } = createComponent();

    expect(component.errorMessage()).toBe(
      'No se pudieron cargar los servicios desde Supabase.'
    );
    expect(component.isLoading()).toBe(false);
  });

  it('should reject empty service names before creating', () => {
    const { component } = createComponent();

    component.newServiceName = '   ';
    component.addService();

    expect(repository.create).not.toHaveBeenCalled();
    expect(component.errorMessage()).toBe(
      'Introduce un nombre de servicio antes de guardar.'
    );
  });

  it('should create a service and reload the list', () => {
    repository.getAll
      .mockReturnValueOnce(of([]))
      .mockReturnValueOnce(of(servicesFixture));

    const { component } = createComponent();

    component.newServiceName = '  Netflix  ';
    component.addService();

    expect(repository.create).toHaveBeenCalledWith({
      service_name: 'Netflix'
    });
    expect(repository.getAll).toHaveBeenCalledTimes(2);
    expect(component.newServiceName).toBe('');
    expect(component.services()).toEqual(servicesFixture);
    expect(component.isSaving()).toBe(false);
  });

  it('should show an error when create fails', () => {
    repository.create.mockReturnValue(throwError(() => new Error('create failed')));

    const { component } = createComponent();

    component.newServiceName = 'Prime Video';
    component.addService();

    expect(component.errorMessage()).toBe(
      'No se pudo crear el servicio digital.'
    );
    expect(component.isSaving()).toBe(false);
  });

  it('should start and cancel edit mode', () => {
    const { component } = createComponent();
    const service = servicesFixture[0];

    component.startEdit(service);
    expect(component.editingId).toBe(service.id);
    expect(component.editingServiceName).toBe(service.service_name);

    component.cancelEdit();
    expect(component.editingId).toBeNull();
    expect(component.editingServiceName).toBe('');
  });

  it('should reject empty edited names', () => {
    const { component } = createComponent();
    const service = servicesFixture[0];

    component.startEdit(service);
    component.editingServiceName = '   ';
    component.saveEdit(service);

    expect(repository.updateName).not.toHaveBeenCalled();
    expect(component.errorMessage()).toBe(
      'El nombre del servicio no puede quedar vacio.'
    );
  });

  it('should update a service and exit edit mode', () => {
    repository.getAll
      .mockReturnValueOnce(of([]))
      .mockReturnValueOnce(of(servicesFixture));

    const { component } = createComponent();
    const service = servicesFixture[0];

    component.startEdit(service);
    component.editingServiceName = '  Prime Video  ';
    component.saveEdit(service);

    expect(repository.updateName).toHaveBeenCalledWith(service.id, 'Prime Video');
    expect(repository.getAll).toHaveBeenCalledTimes(2);
    expect(component.editingId).toBeNull();
    expect(component.editingServiceName).toBe('');
    expect(component.isSaving()).toBe(false);
  });

  it('should show an error when update fails', () => {
    repository.updateName.mockReturnValue(throwError(() => new Error('update failed')));

    const { component } = createComponent();
    const service = servicesFixture[0];

    component.startEdit(service);
    component.editingServiceName = 'Prime Video';
    component.saveEdit(service);

    expect(component.errorMessage()).toBe(
      'No se pudo actualizar el servicio digital.'
    );
    expect(component.isSaving()).toBe(false);
  });

  it('should delete a service and reload the list', () => {
    repository.getAll.mockReturnValueOnce(of([])).mockReturnValueOnce(of([]));

    const { component } = createComponent();
    const service = servicesFixture[0];

    component.startEdit(service);
    component.removeService(service);

    expect(repository.deleteById).toHaveBeenCalledWith(service.id);
    expect(repository.getAll).toHaveBeenCalledTimes(2);
    expect(component.editingId).toBeNull();
    expect(component.isSaving()).toBe(false);
  });

  it('should show an error when delete fails', () => {
    repository.deleteById.mockReturnValue(throwError(() => new Error('delete failed')));

    const { component } = createComponent();
    const service = servicesFixture[0];

    component.removeService(service);

    expect(component.errorMessage()).toBe(
      'No se pudo eliminar el servicio digital.'
    );
    expect(component.isSaving()).toBe(false);
  });
});
