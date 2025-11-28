import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';                    
import { Contacto } from '../interfaces/contacto';
import { StateContacto } from '../interfaces/state-contacto';
import { API_URL } from '../../app.config';

@Injectable({
  providedIn: 'root'
})
export class ContactosService {
  private http = inject(HttpClient);
  url: string = API_URL + '/';


  #state = signal<StateContacto>({
    loading: true,
    contactos: []
  });

  contactos = computed(() => this.#state().contactos);
  loading   = computed(() => this.#state().loading);

  constructor() {
    this.refresh();
  }


  refresh(): void {
    this.#state.set({ loading: true, contactos: [] });

    this.http.get<Contacto[]>(`${this.url}contactos`).subscribe({
      next: (res) => {
        this.#state.set({
          loading: false,
          contactos: res
        });
      },
      error: (error) => {
        console.error('Error al cargar contactos:', error);


        this.#state.set({
          loading: false,
          contactos: []
        });
      }
    });
  }

  create(contacto: Contacto) {

    return this.http.post<Contacto>(`${this.url}contactos`, contacto).pipe(
      tap(() => this.refresh())
    );
  }

  update(contacto: Contacto) {
    if (!contacto.id) {
      console.error('No se puede actualizar un contacto sin id');

      return this.http.put<Contacto>(`${this.url}contactos/0`, contacto, { params: { fake: '1' } });
    }

    return this.http.put<Contacto>(`${this.url}contactos/${contacto.id}`, contacto).pipe(
      tap(() => this.refresh())
    );
  }

  delete(contacto: Contacto) {
    return this.http.delete(`${this.url}contactos/${contacto.id}`).pipe(
      tap(() => this.refresh())
    );
  }
}
