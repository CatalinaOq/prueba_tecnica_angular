import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { EntidadesService } from './services/entidades.service';
import { Entidad } from './interfaces/entidad';
import { MessageService } from 'primeng/api';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-entidades',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    TableModule,
    ToastModule,
    ToolbarModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule
  ],
  templateUrl: './entidades.component.html',
  styleUrl: './entidades.component.css',
  providers: [MessageService]
})
export default class EntidadesComponent {

  public entidadesService = inject(EntidadesService);
  public messageService = inject(MessageService);
  private fb = inject(FormBuilder);

  total = computed(() => this.entidadesService.entidades().length);

  selectedEntidades: Entidad[] = [];

  entidades = computed(() => this.entidadesService.entidades());
  loading   = computed(() => this.entidadesService.loading());

  displayModal: boolean = false;

  //formulario reactivo
  formEntidad = this.fb.group({
    id:[null as number | null],
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100), Validators.pattern(/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s.]+$/)]],
    nit: ['', [Validators.required, Validators.minLength(9), Validators.maxLength(10), Validators.pattern(/^[0-9]+$/)]],
    telefono: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10), Validators.pattern(/^[0-9]+$/)]],
    direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(150)]]
  });

  constructor() {}

  openNew(): void {
    this.formEntidad.reset();
    this.displayModal = true;
  }

  edit(entidad: Entidad): void {
    this.formEntidad.reset();
    this.formEntidad.patchValue(entidad);
    this.displayModal = true;
  }

  onSubmit(): void {
    if (this.formEntidad.invalid) {
      this.formEntidad.markAllAsTouched();
      return;
    }

    const entidad = this.formEntidad.value as Entidad;

    if (entidad.id) {
      this.entidadesService.update(entidad).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Entidad actualizada correctamente',
          });
          this.displayModal = false;
        },
        error: (err) => {
          const msg =
            err?.error?.error ||
            err?.error?.message ||
            'Error al actualizar la entidad';

          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: msg,
          });
        }
      });
    } else {
      this.entidadesService.create(entidad).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Entidad creada correctamente',
          });
          this.displayModal = false;
        },
        error: (err) => {
          const msg =
            err?.error?.error ||
            err?.error?.message ||
            'Error al crear la entidad';

          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: msg,
          });
        }
      });
    }
  }

  deleteSelected(): void {
    if (!this.selectedEntidades || this.selectedEntidades.length === 0) {
      return;
    }

    const entidadesAEliminar = [...this.selectedEntidades];
    this.selectedEntidades = [];

    let eliminadas = 0;
    const total = entidadesAEliminar.length;
    let huboError = false;

    entidadesAEliminar.forEach(e => {
      this.entidadesService.delete(e).subscribe({
        next: () => {
          eliminadas++;
          if (eliminadas === total && !huboError) {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: total === 1
                ? 'Entidad eliminada correctamente'
                : 'Entidades eliminadas correctamente',
            });
          }
        },
        error: (err: any) => {
          console.error('Error al eliminar la entidad:', err);
          huboError = true;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error la entidad se encuentra asociada a un contacto',
          });
        }
      });
    });
  }
}
