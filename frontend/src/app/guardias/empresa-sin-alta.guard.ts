import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { AlbumesService } from '@servicios/albumes.service';
import { SuscripcionEstado } from '@servicios/suscripcion-estado.service';

/** Deja ver "Elegí tu plan" solo a la empresa que todavía no terminó el alta. */
export const empresaSinAltaGuard: CanActivateFn = (): Observable<
    boolean | UrlTree
> => {
    const albumes = inject(AlbumesService);
    const estado = inject(SuscripcionEstado);
    const router = inject(Router);

    const alPanel = () => router.createUrlTree(['/empresa/panel/estadisticas']);

    return albumes.obtenerMisAlbumes().pipe(
        map((lista) => {
            if (lista.length > 0) {
                estado.marcarAltaCompletada();
                return alPanel();
            }
            estado.limpiarAltaCompletada();
            return true;
        }),
        // Si el back falla, se usa la marca local como respaldo.
        catchError(() => of(estado.altaCompletada() ? alPanel() : true)),
    );
};
