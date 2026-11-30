import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { UsuarioRespuesta } from '@modelos/usuario.model';


@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private readonly api = inject(ApiService);

  obtenerUsuarios(): Observable<UsuarioRespuesta[]> {
    return this.api.get<UsuarioRespuesta[]>('Usuarios');
  }

  registrarEmpleado(datos: {
    nombreUsuario: string;
    email: string;
    password: string;
  }): Observable<UsuarioRespuesta> {
    return this.api.post<UsuarioRespuesta>('empresa/empleados', datos);
  }

  obtenerEmpleados(): Observable<UsuarioRespuesta[]> {
    return this.api.get<UsuarioRespuesta[]>('empresa/empleados');
  }

  editarEmpleado(id: number, nombreUsuario: string): Observable<UsuarioRespuesta> {
    return this.api.put<UsuarioRespuesta>(`empresa/empleados/${id}`, { nombreUsuario });
  }

  eliminarEmpleado(id: number): Observable<void> {
    return this.api.delete<void>(`empresa/empleados/${id}`);
  }

}
