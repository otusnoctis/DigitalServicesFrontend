import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DigitalServiceRecord } from './digital-services/digital-service.model';
import { DigitalServicesRepository } from './digital-services/digital-services.repository';

@Component({
  selector: 'app-root',
  imports: [FormsModule, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly repository = inject(DigitalServicesRepository);

  protected readonly services = signal<DigitalServiceRecord[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly isSaving = signal(false);
  protected readonly errorMessage = signal('');

  protected newServiceName = '';
  protected editingId: string | null = null;
  protected editingServiceName = '';

  ngOnInit(): void {
    this.loadServices();
  }

  protected addService(): void {
    const serviceName = this.newServiceName.trim();

    if (!serviceName) {
      this.errorMessage.set('Introduce un nombre de servicio antes de guardar.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');

    this.repository.create({ service_name: serviceName }).subscribe({
      next: () => {
        this.newServiceName = '';
        this.loadServices();
      },
      error: () => {
        this.isSaving.set(false);
        this.errorMessage.set('No se pudo crear el servicio digital.');
      }
    });
  }

  protected startEdit(service: DigitalServiceRecord): void {
    this.editingId = service.id;
    this.editingServiceName = service.service_name;
    this.errorMessage.set('');
  }

  protected cancelEdit(): void {
    this.editingId = null;
    this.editingServiceName = '';
  }

  protected saveEdit(service: DigitalServiceRecord): void {
    const serviceName = this.editingServiceName.trim();

    if (!serviceName) {
      this.errorMessage.set('El nombre del servicio no puede quedar vacio.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');

    this.repository.updateName(service.id, serviceName).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadServices();
      },
      error: () => {
        this.isSaving.set(false);
        this.errorMessage.set('No se pudo actualizar el servicio digital.');
      }
    });
  }

  protected removeService(service: DigitalServiceRecord): void {
    this.isSaving.set(true);
    this.errorMessage.set('');

    this.repository.deleteById(service.id).subscribe({
      next: () => {
        if (this.editingId === service.id) {
          this.cancelEdit();
        }

        this.loadServices();
      },
      error: () => {
        this.isSaving.set(false);
        this.errorMessage.set('No se pudo eliminar el servicio digital.');
      }
    });
  }

  private loadServices(): void {
    this.isLoading.set(true);

    this.repository.getAll().subscribe({
      next: (services) => {
        this.services.set(services);
        this.isLoading.set(false);
        this.isSaving.set(false);
      },
      error: () => {
        this.errorMessage.set('No se pudieron cargar los servicios desde Supabase.');
        this.isLoading.set(false);
        this.isSaving.set(false);
      }
    });
  }
}
