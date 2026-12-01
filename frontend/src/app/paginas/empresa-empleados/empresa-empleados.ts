import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import type { UsuarioRespuesta } from '@modelos/usuario.model';
import { AlbumesService } from '@servicios/albumes.service';
import { UsuariosService } from '@servicios/usuario.service';

@Component({
  selector: 'app-empresa-empleados',
  standalone: true,
  templateUrl: './empresa-empleados.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmpresaEmpleados implements OnInit {
  private readonly usuariosService = inject(UsuariosService);
  private readonly albumesService = inject(AlbumesService);

  protected readonly nombreMarca = signal('');
  protected readonly nombreUsuario = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly registrando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly exito = signal<string | null>(null);

  protected readonly empleados = signal<UsuarioRespuesta[]>([]);
  protected readonly cargandoLista = signal(true);
  protected readonly errorLista = signal<string | null>(null);

  protected readonly editandoId = signal<number | null>(null);
  protected readonly nombreEditado = signal('');
  protected readonly guardandoEdicion = signal(false);
  protected readonly eliminandoId = signal<number | null>(null);

  ngOnInit(): void {
    this.cargarNombreMarca();
    this.cargarEmpleados();
  }

  private cargarNombreMarca(): void {
    this.albumesService.obtenerMisAlbumes().subscribe({
      next: (colecciones) => {
        const marca = colecciones.find((c) => c.marcaNombre)?.marcaNombre ?? '';
        this.nombreMarca.set(marca);
      },
      error: () => {
        // Silencioso: no bloquea la gestión de empleados
      },
    });
  }

  protected cargarEmpleados(): void {
    this.cargandoLista.set(true);
    this.errorLista.set(null);

    this.usuariosService.obtenerEmpleados().subscribe({
      next: (lista) => {
        this.empleados.set(lista);
        this.cargandoLista.set(false);
      },
      error: () => {
        this.cargandoLista.set(false);
        this.errorLista.set('No se pudieron cargar los empleados.');
      },
    });
  }

  protected registrar(event: Event): void {
    event.preventDefault();
    const nombreUsuario = this.nombreUsuario().trim();
    const email = this.email().trim();
    const password = this.password();

    if (!nombreUsuario || !email || !password) {
      this.error.set('Completá todos los campos para registrar al empleado.');
      return;
    }

    this.registrando.set(true);
    this.error.set(null);
    this.exito.set(null);

    this.usuariosService.registrarEmpleado({ nombreUsuario, email, password }).subscribe({
      next: (empleado) => {
        this.registrando.set(false);
        this.exito.set(`Empleado "${empleado.nombreUsuario}" registrado correctamente.`);
        this.nombreUsuario.set('');
        this.email.set('');
        this.password.set('');
        this.empleados.update((lista) =>
          [...lista, empleado].sort((a, b) => a.nombreUsuario.localeCompare(b.nombreUsuario)),
        );
      },
      error: (err) => {
        this.registrando.set(false);
        this.error.set(
          err?.error?.mensaje ?? err?.error?.title ?? 'No se pudo registrar el empleado.',
        );
      },
    });
  }

  protected iniciarEdicion(empleado: UsuarioRespuesta): void {
    this.editandoId.set(empleado.id);
    this.nombreEditado.set(empleado.nombreUsuario);
    this.errorLista.set(null);
  }

  protected cancelarEdicion(): void {
    this.editandoId.set(null);
    this.nombreEditado.set('');
  }

  protected guardarEdicion(id: number): void {
    const nuevoNombre = this.nombreEditado().trim();
    if (!nuevoNombre) {
      this.errorLista.set('El nombre de usuario no puede estar vacío.');
      return;
    }

    this.guardandoEdicion.set(true);
    this.errorLista.set(null);

    this.usuariosService.editarEmpleado(id, nuevoNombre).subscribe({
      next: (actualizado) => {
        this.guardandoEdicion.set(false);
        this.editandoId.set(null);
        this.empleados.update((lista) =>
          lista.map((e) => (e.id === id ? actualizado : e)),
        );
      },
      error: (err) => {
        this.guardandoEdicion.set(false);
        this.errorLista.set(
          err?.error?.mensaje ?? err?.error?.title ?? 'No se pudo actualizar el empleado.',
        );
      },
    });
  }

  protected eliminar(empleado: UsuarioRespuesta): void {
    this.eliminandoId.set(empleado.id);
    this.errorLista.set(null);

    this.usuariosService.eliminarEmpleado(empleado.id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.empleados.update((lista) => lista.filter((e) => e.id !== empleado.id));
      },
      error: (err) => {
        this.eliminandoId.set(null);
        this.errorLista.set(
          err?.error?.mensaje ?? err?.error?.title ?? 'No se pudo eliminar el empleado.',
        );
      },
    });
  }
}
