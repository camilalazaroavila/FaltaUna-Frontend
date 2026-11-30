import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import type { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { Header } from '@compartidos/componentes/layout/header/header';
import { CartaComponent } from '@compartidos/componentes/cartas/carta/carta';
import { CartaSeleccionableComponent } from '@compartidos/componentes/cartas/carta-seleccionable/carta-seleccionable';
import { CartaPopupComponent } from '@compartidos/componentes/cartas/carta-popup/carta-popup';
import { EsqueletoBaraja } from '@compartidos/componentes/feedback/esqueleto/esqueleto-baraja';
import { PulsacionCartaDirective } from '@compartidos/directivas/pulsacion-carta.directive';
import { BarajaService, mapearCartaMazo } from '@servicios/baraja.service';
import type { Carta, CategoriaCarta, RarezaCarta } from '@modelos/carta.model';
import type { MazoApi } from '@modelos/mazo.model';
import { ETIQUETA_CATEGORIA, ETIQUETA_RAREZA } from '@modelos/carta.model';
import {
  PLURAL_RAREZA,
  RAREZAS_BARAJA,
  TAMANIO_BARAJA,
  calcularEstadoBaraja,
  puedeSeleccionar,
} from '@modelos/baraja.model';
import urlGastro from '@svgs/Icon_GastroInv.svg';
import urlCosme from '@svgs/Icon_CosmeInv.svg';
import urlDeco from '@svgs/Icon_DecoInv.svg';
import urlIndumentaria from '@svgs/Icon_IndumentariaInv.svg';
import urlEntretenimiento from '@svgs/Icon_EntretenimientoInv.svg';
import urlMusica from '@svgs/Icon_MusicaINV.svg';
import urlTecno from '@svgs/Icon_TecnoInv.svg';
import urlLogo from '@svgs/Imagotipo_claro.svg';
interface BotonCategoria {
  readonly categoria: CategoriaCarta;
  readonly etiqueta: string;
  readonly urlIcono: string;
}
type OrdenCatalogo = 'rareza-desc' | 'rareza-asc' | 'nombre-asc' | 'nombre-desc';
interface OpcionOrden {
  readonly valor: OrdenCatalogo;
  readonly etiqueta: string;
}
@Component({
  selector: 'app-mi-baraja',
  standalone: true,
  imports: [
    RouterLink,
    Header,
    CartaComponent,
    CartaSeleccionableComponent,
    CartaPopupComponent,
    PulsacionCartaDirective,
    EsqueletoBaraja,
  ],
  templateUrl: './mi-baraja.html',
  styleUrl: './mi-baraja.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MiBaraja {
  private readonly barajaService = inject(BarajaService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly tamanoBaraja = TAMANIO_BARAJA;
  protected readonly etiquetaRareza = ETIQUETA_RAREZA;
  protected readonly urlLogo = urlLogo;
  /** Tinte beige de los iconos de categoría (mismo que la vista "Mis cartas"). */
  protected readonly tinteIcono =
    'brightness(0) saturate(100%) invert(44%) sepia(34%) saturate(229%) hue-rotate(19deg) brightness(173%) contrast(129%)';
  // Datos
  protected readonly cargandoCartas = signal(true);
  protected readonly cargandoMazos = signal(true);
  protected readonly cargando = computed(() => this.cargandoCartas() || this.cargandoMazos());
  protected readonly coleccion = signal<Carta[]>([]);
  protected readonly seleccion = signal<Carta[]>([]);
  protected readonly nombreBaraja = signal('Mi baraja');
  protected readonly mazos = signal<readonly MazoApi[]>([]);
  protected readonly mazoSeleccionadoId = signal<number | null>(null);
  // Detalle de carta
  protected readonly cartaPopup = signal<Carta | null>(null);
  // Filtros del catálogo
  protected readonly busqueda = signal('');
  protected readonly categoriaActiva = signal<CategoriaCarta | null>(null);
  protected readonly filtroRareza = signal<RarezaCarta | null>(null);
  protected readonly orden = signal<OrdenCatalogo>('rareza-desc');
  /** Rarezas de mayor a menor poder, para los chips de filtro. */
  protected readonly rarezasDisponibles = [...RAREZAS_BARAJA]
    .reverse()
    .map((rareza) => ({ rareza, etiqueta: ETIQUETA_RAREZA[rareza] }));
  protected readonly ordenesDisponibles: readonly OpcionOrden[] = [
    { valor: 'rareza-desc', etiqueta: 'Rareza (mayor a menor)' },
    { valor: 'rareza-asc', etiqueta: 'Rareza (menor a mayor)' },
    { valor: 'nombre-asc', etiqueta: 'Nombre (A-Z)' },
    { valor: 'nombre-desc', etiqueta: 'Nombre (Z-A)' },
  ];
  // Feedback
  protected readonly aviso = signal<string | null>(null);
  protected readonly guardando = signal(false);
  protected readonly guardado = signal(false);
  protected readonly categoriasDisponibles: readonly BotonCategoria[] = [
    { categoria: 'gastronomia', etiqueta: ETIQUETA_CATEGORIA.gastronomia, urlIcono: urlGastro },
    { categoria: 'cosmeticos', etiqueta: ETIQUETA_CATEGORIA.cosmeticos, urlIcono: urlCosme },
    { categoria: 'decoracion', etiqueta: ETIQUETA_CATEGORIA.decoracion, urlIcono: urlDeco },
    {
      categoria: 'indumentaria',
      etiqueta: ETIQUETA_CATEGORIA.indumentaria,
      urlIcono: urlIndumentaria,
    },
    {
      categoria: 'entretenimiento',
      etiqueta: ETIQUETA_CATEGORIA.entretenimiento,
      urlIcono: urlEntretenimiento,
    },
    { categoria: 'musica', etiqueta: ETIQUETA_CATEGORIA.musica, urlIcono: urlMusica },
    { categoria: 'tecnologia', etiqueta: ETIQUETA_CATEGORIA.tecnologia, urlIcono: urlTecno },
  ];
  /** Estado derivado de la selección (total, conteos por rareza, si se puede guardar). */
  protected readonly estado = computed(() => calcularEstadoBaraja(this.seleccion()));

  /** Mensaje explicativo claro de qué cartas o rarezas faltan para completar la baraja. */
  protected readonly mensajeFaltantes = computed(() => {
    const est = this.estado();
    if (est.completa) {
      return null;
    }
    if (est.total < TAMANIO_BARAJA) {
      const faltan = est.faltantes;
      const rarezasFaltantes = est.conteos
        .filter((c) => c.seleccionadas < c.maximo)
        .map((c) => {
          const diff = c.maximo - c.seleccionadas;
          return `${diff} ${diff === 1 ? ETIQUETA_RAREZA[c.rareza] : PLURAL_RAREZA[c.rareza]}`;
        })
        .join(', ');

      const palabra = faltan === 1 ? 'Falta 1 carta' : `Faltan ${faltan} cartas`;
      return `${palabra} para poder guardar (requiere: ${rarezasFaltantes}).`;
    }

    const detalle = est.conteos
      .map((c) => `${c.seleccionadas}/${c.maximo} ${ETIQUETA_RAREZA[c.rareza]}`)
      .join(', ');
    return `Tenés 12 cartas, pero la composición reglamentaria debe ser: 5 comunes, 4 raras, 2 épicas y 1 legendaria (actual: ${detalle}).`;
  });
  protected readonly porcentaje = computed(() =>
    Math.round((this.estado().total / TAMANIO_BARAJA) * 100),
  );
  protected readonly idsSeleccionados = computed(
    () => new Set(this.seleccion().map((carta) => carta.id)),
  );
  /** Cartas que no se pueden sumar: baraja llena o tope de rareza alcanzado. */
  protected readonly idsBloqueados = computed(() => {
    const seleccion = this.seleccion();
    const llena = seleccion.length >= TAMANIO_BARAJA;
    const porRareza = new Map(this.estado().conteos.map((conteo) => [conteo.rareza, conteo]));
    return new Set(
      this.coleccion()
        .filter((carta) => !this.idsSeleccionados().has(carta.id))
        .filter((carta) => {
          if (llena) {
            return true;
          }
          const conteo = porRareza.get(carta.rareza);
          return conteo ? conteo.seleccionadas >= conteo.maximo : false;
        })
        .map((carta) => carta.id),
    );
  });
  protected readonly cartasFiltradas = computed(() => {
    let cartas = this.coleccion();
    const termino = this.busqueda().trim().toLowerCase();
    if (termino) {
      cartas = cartas.filter((carta) => carta.nombre.toLowerCase().includes(termino));
    }
    const categoria = this.categoriaActiva();
    if (categoria) {
      cartas = cartas.filter((carta) => carta.categoria === categoria);
    }
    const rareza = this.filtroRareza();
    if (rareza) {
      cartas = cartas.filter((carta) => carta.rareza === rareza);
    }
    return [...cartas].sort(this.comparar());
  });
  /** Comparador según el orden elegido (por defecto: rareza de mayor a menor). */
  private comparar(): (a: Carta, b: Carta) => number {
    const orden = this.orden();
    const rango = (carta: Carta) => RAREZAS_BARAJA.indexOf(carta.rareza);
    const porNombre = (a: Carta, b: Carta) => a.nombre.localeCompare(b.nombre, 'es');
    switch (orden) {
      case 'rareza-desc':
        return (a, b) => rango(b) - rango(a) || porNombre(a, b);
      case 'rareza-asc':
        return (a, b) => rango(a) - rango(b) || porNombre(a, b);
      case 'nombre-desc':
        return (a, b) => b.nombre.localeCompare(a.nombre, 'es');
      case 'nombre-asc':
      default:
        return porNombre;
    }
  }
  protected readonly sinResultados = computed(() => this.cartasFiltradas().length === 0);
  /** Los 12 casilleros del panel: cartas elegidas primero, huecos al final. */
  protected readonly casilleros = computed<(Carta | null)[]>(() => {
    const seleccion = this.seleccion();
    return Array.from({ length: TAMANIO_BARAJA }, (_, indice) => seleccion[indice] ?? null);
  });
  constructor() {
    this.barajaService
      .obtenerCartasDisponibles()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cartas) => {
          this.coleccion.set(cartas);
          const categoriasPorId = new Map(cartas.map((c) => [c.id, c.categoria]));
          this.seleccion.update((sel) =>
            sel.map((c) => {
              const cat = categoriasPorId.get(c.id);
              return cat ? { ...c, categoria: cat } : c;
            }),
          );
          this.cargandoCartas.set(false);
        },
        error: () => {
          this.cargandoCartas.set(false);
        },
      });

    this.cargarMazos();

    let observer: ResizeObserver | null = null;
    effect((onCleanup) => {
      const el = this.panelBaraja()?.nativeElement;
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (!el || typeof window === 'undefined') {
        return;
      }
      this.recalcularStickyTop();

      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => {
          this.recalcularStickyTop();
        });
        observer.observe(el);
      }

      onCleanup(() => {
        if (observer) {
          observer.disconnect();
          observer = null;
        }
      });
    });
  }

  protected cargarMazos(): void {
    this.barajaService
      .obtenerMazos()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (mazos) => {
          this.mazos.set(mazos);
          const actualId = this.mazoSeleccionadoId();
          const seleccionado = actualId !== null
            ? mazos.find((m) => m.id === actualId) ?? mazos[0]
            : mazos[0];
          if (seleccionado && actualId === null) {
            this.seleccionarMazo(seleccionado);
          }
          this.cargandoMazos.set(false);
        },
        error: () => {
          this.cargandoMazos.set(false);
        },
      });
  }

  protected seleccionarMazo(mazo: MazoApi): void {
    this.mazoSeleccionadoId.set(mazo.id);
    this.nombreBaraja.set(mazo.nombre);
    const cartasColeccion = new Map(this.coleccion().map((c) => [c.id, c]));
    this.seleccion.set(
      mazo.cartas.map((cartaMazo) => {
        const carta = mapearCartaMazo(cartaMazo);
        const cartaCol = cartasColeccion.get(carta.id);
        return cartaCol ? { ...carta, categoria: cartaCol.categoria } : carta;
      }),
    );
    this.aviso.set(null);
    this.guardado.set(false);
  }

  protected iniciarNuevaBaraja(): void {
    this.mazoSeleccionadoId.set(null);
    this.nombreBaraja.set('Mi nueva baraja');
    this.seleccion.set([]);
    this.aviso.set(null);
    this.guardado.set(false);
  }

  protected actualizarBusqueda(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }
  protected toggleCategoria(categoria: CategoriaCarta): void {
    this.categoriaActiva.update((actual) => (actual === categoria ? null : categoria));
  }
  protected toggleRareza(rareza: RarezaCarta): void {
    this.filtroRareza.update((actual) => (actual === rareza ? null : rareza));
  }
  protected cambiarOrden(evento: Event): void {
    this.orden.set((evento.target as HTMLSelectElement).value as OrdenCatalogo);
  }
  protected alternar(carta: Carta): void {
    if (this.idsSeleccionados().has(carta.id)) {
      this.quitar(carta);
      return;
    }
    const resultado = puedeSeleccionar(carta, this.seleccion());
    if (!resultado.permitido) {
      this.aviso.set(resultado.motivo ?? 'No podés agregar esa carta.');
      return;
    }
    this.seleccion.update((seleccion) => [...seleccion, carta]);
    this.aviso.set(null);
    this.guardado.set(false);
  }
  protected quitar(carta: Carta): void {
    this.seleccion.update((seleccion) => seleccion.filter((c) => c.id !== carta.id));
    this.aviso.set(null);
    this.guardado.set(false);
  }
  protected vaciar(): void {
    this.seleccion.set([]);
    this.aviso.set(null);
    this.guardado.set(false);
  }
  protected guardar(): void {
    if (!this.estado().puedeConfirmar || this.guardando()) {
      return;
    }
    this.guardando.set(true);
    this.barajaService
      .guardarBaraja(this.seleccion(), this.nombreBaraja(), this.mazoSeleccionadoId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.guardando.set(false);
          this.guardado.set(true);
          this.aviso.set(null);
          toast.success('Baraja guardada con éxito');
          this.cargarMazos();
        },
        error: (error: HttpErrorResponse) => {
          console.error('[MiBaraja] Falló guardarBaraja', {
            estado: error.status,
            url: error.url,
            respuestaDelBack: error.error,
            enviado: {
              nombre: this.nombreBaraja().trim(),
              cartasIds: this.seleccion().map((carta) => Number(carta.id)),
            },
          });
          this.guardando.set(false);
          const mensajeError =
            error.error?.mensaje ??
            error.error?.message ??
            error.error?.title ??
            'No se pudo guardar la baraja. Intentá de nuevo.';
          this.aviso.set(mensajeError);
          toast.error(mensajeError);
        },
      });
  }
  protected actualizarNombre(evento: Event): void {
    this.nombreBaraja.set((evento.target as HTMLInputElement).value);
    this.guardado.set(false);
  }
  protected abrirPopup(carta: Carta): void {
    this.cartaPopup.set(carta);
  }
  protected cerrarPopup(): void {
    this.cartaPopup.set(null);
  }
  protected readonly mostrarBotonSubir = signal(false);
  protected readonly panelBaraja = viewChild<ElementRef<HTMLElement>>('panelBaraja');
  protected readonly stickyTop = signal<string | null>(null);

  protected recalcularStickyTop(): void {
    if (typeof window === 'undefined') {
      return;
    }
    const el = this.panelBaraja()?.nativeElement;
    if (!el) {
      return;
    }
    const anchoVentana = window.innerWidth;
    const altoVentana = window.innerHeight;

    // En móviles / vista apilada (< 640px)
    if (anchoVentana < 640) {
      this.stickyTop.set(null);
      return;
    }

    // En pantallas grandes (>= 1600px y altura cómoda > 850px) dejarlo como estaba arriba
    if (anchoVentana >= 1600 && altoVentana > 850) {
      this.stickyTop.set('1.25rem');
      return;
    }

    // En pantallas de 1366 / laptops donde el panel no entra completo con top normal:
    // Se calcula un top negativo para que el usuario scrollee hasta el final del panel
    // y allí se vuelva fijo, manteniendo visibles las cartas elegidas y el botón de guardar.
    const altoPanel = el.offsetHeight;
    if (altoPanel > 0 && altoPanel + 30 > altoVentana) {
      const topCalculado = altoVentana - altoPanel - 20;
      this.stickyTop.set(`${topCalculado}px`);
    } else {
      this.stickyTop.set('1.25rem');
    }
  }

  @HostListener('window:resize')
  protected alRedimensionarVentana(): void {
    this.recalcularStickyTop();
  }

  @HostListener('window:scroll')
  protected alScrollearVentana(): void {
    if (typeof window !== 'undefined') {
      this.mostrarBotonSubir.set(window.scrollY > 250);
    }
  }

  protected volverAlInicio(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}