import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';

import { ContactosService } from './services/contactos.service';
import { Contacto } from './interfaces/contacto';
import { EntidadesService } from '../entidades/services/entidades.service';

@Component({
  selector: 'app-contactos',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    ToolbarModule,
    TableModule,
    ToastModule,
    DialogModule,
    InputTextModule,
    ReactiveFormsModule
  ],
  templateUrl: './contactos.component.html',
  styleUrls: ['./contactos.component.css'],
  providers: [MessageService]
})
export default class ContactosComponent {
  private fb = inject(FormBuilder);
  public contactosService = inject(ContactosService);

  public entidadesService = inject(EntidadesService);
  public listaEntidades = computed(() => this.entidadesService.entidades());

  public messageService = inject(MessageService);


  total = computed(() => this.contactosService.contactos().length);

  selectedContactos: Contacto[] = [];

  contactoDialog = false;

  contacto: Contacto = {} as Contacto;

  //formulario reactivo
  form = this.fb.group({
    identificacion: ['', [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.minLength(5), Validators.maxLength(10)]],
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100), Validators.pattern(/^[a-zA-Z\s]+$/)]],
    telefono: ['', [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.minLength(10), Validators.maxLength(10)]],
    email: ['', [Validators.required, Validators.pattern(/^[\w\.-]+@[\w\.-]+\.\w{2,}$/)]],
    direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(150)]],
    entidad_id: [null as number | null, Validators.required]
  });

  get fc() {
  return this.form.controls;
}

 constructor() {}

  openNew(): void {
    this.contacto = {} as Contacto;
    this.form.reset();
    this.contactoDialog = true;
  }

  edit(contacto: Contacto): void {
    this.contacto = { ...contacto };
    this.form.reset();

    this.form.patchValue({
      identificacion: contacto.identificacion,
      nombre: contacto.nombre,
      telefono: contacto.telefono,
      email: contacto.email,
      direccion: contacto.direccion,
      entidad_id: contacto.entidad_id
    });

    this.contactoDialog = true;
  }

  hideDialog(): void {
    this.contactoDialog = false;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;

    this.contacto = {
      ...this.contacto,
      identificacion: v.identificacion ?? '',
      nombre: v.nombre ?? '',
      telefono: v.telefono ?? '',
      email: v.email ?? '',
      direccion: v.direccion ?? '',
      entidad_id: Number(v.entidad_id)
    };


    if (this.contacto.id) {
      this.contactosService.update(this.contacto).subscribe({
        next: () => {
          this.messageService.add({severity: 'success', summary: 'Éxito',detail: 'Contacto actualizado correctamente',
          });
          this.contactoDialog = false;
        },
        error: (err) => {
          const msg =
            err?.error?.error || err?.error?.message || this.firstValidationError(err?.error?.errors) ||
            'Error al actualizar el contacto';

          this.messageService.add({
            severity: 'error', summary: 'Error', detail: msg,
          });
        }
      });


    } else {
      this.contactosService.create(this.contacto).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success', summary: 'Éxito', detail: 'Contacto creado correctamente',
          });
          this.contactoDialog = false;
        },
        error: (err) => {
          const msg =
            err?.error?.error || err?.error?.message || this.firstValidationError(err?.error?.errors) ||
            'Error al crear el contacto';

          this.messageService.add({
            severity: 'error', summary: 'Error', detail: msg,
          });
        }
      });
    }
  }


  private firstValidationError(errors: any): string | null {
    if (!errors || typeof errors !== 'object') return null;
    const firstKey = Object.keys(errors)[0];
    if (!firstKey || !Array.isArray(errors[firstKey]) || errors[firstKey].length === 0) {
      return null;
    }
    return errors[firstKey][0];
  }

  nombreEntidad(contacto: Contacto): string {
    const entidades = this.listaEntidades();
    const encontrada = entidades.find(e => e.id === contacto.entidad_id);
    return encontrada ? encontrada.nombre : '';
  }

  deleteSelected(): void {
    if (!this.selectedContactos.length) return;

    const contactosAEliminar = [...this.selectedContactos];
    this.selectedContactos = [];

    let eliminados = 0;
    const total = contactosAEliminar.length;
    let huboError = false;

    contactosAEliminar.forEach(c => {
      this.contactosService.delete(c).subscribe({
        next: () => {
          eliminados++;
          if (eliminados === total && !huboError) {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: total === 1
                ? 'Contacto eliminado correctamente'
                : 'Contactos eliminados correctamente',
            });
          }
        },
        error: (err) => {
          console.error('Error al eliminar contacto', err);
          if (!huboError) {
            huboError = true;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Error al eliminar uno o más contactos',
            });
          }
        }
      });
    });
  }
}
