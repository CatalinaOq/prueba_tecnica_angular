import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { StateEntidad } from '../interfaces/state-entidad';
import { Entidad } from '../interfaces/entidad';
import { API_URL } from '../../app.config';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class EntidadesService {

  private http = inject(HttpClient);
  url: string = API_URL + '/';

  #state = signal<StateEntidad>({
    loading: true,
    entidades: []
  });

  entidades = computed(() => this.#state().entidades);
  loading = computed(() => this.#state().loading);

  constructor() {
    this.refresh();
  }

  refresh(): void {
    this.#state.set({ loading: true, entidades: [] });

    this.http.get<Entidad[]>(`${this.url}entidades`).subscribe({
      next: (res) => {
        this.#state.set({
          loading: false,
          entidades: res,
        });
      },
      error: (error) => {
        console.error('Error al cargar entidades:', error);

        this.#state.set({
          loading: false,
          entidades: []
        });
      }
    });
  }

  delete(entidad: Entidad): Observable<void> {
    return this.http.delete<void>(`${this.url}entidades/${entidad.id}`).pipe(
      tap(() => {
        this.refresh();
      })
    );
  }

  create(entidad: Entidad): Observable<Entidad> {
    return this.http.post<Entidad>(`${this.url}entidades`, entidad).pipe(
      tap(() => {
        this.refresh();
      })
    );
  }

  update(entidad: Entidad): Observable<Entidad> {
    if (!entidad.id) {
      console.error('No se puede actualizar una entidad sin id');
      // devolvemos un Observable vacío para no romper la firma
      return new Observable<Entidad>((subscriber) => {
        subscriber.error('No se puede actualizar una entidad sin id');
      });
    }

    return this.http.put<Entidad>(`${this.url}entidades/${entidad.id}`, entidad).pipe(
      tap(() => {
        this.refresh();
      })
    );
  }
}
