import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, map, of, switchMap, tap } from 'rxjs';
import { toast } from 'ngx-sonner';

import { PartidaApiService } from '@servicios/servicios-partida/partida-api.service';
import { PartidaEstadoService } from '@servicios/servicios-partida/partida-estado.service';
import type { EscenarioPartidaTutorial } from '@servicios/servicios-partida/partida-estado.service';
import { JUGADORES_MOCK } from '@servicios/servicios-partida/zonas-mock.service';
import { CARTAS_MOCK } from '@modelos/cartas.mock';
import { FOTOS_CARTAS_CATALOGO } from '@modelos/catalogo-cartas-imagenes';
import { SLOTS_POR_LADO } from '@modelos/partida.model';
import type {
  Carta,
  EfectoCategoriaCarta,
  RarezaCarta } from '@modelos/carta.model';
import {
  CATEGORIA_POR_DEFECTO,
  categoriaCartaDesdeNombre,
  normalizarUrlImagen,
  rarezaDesdeNombre,
  } from '@modelos/carta.model';
import type {
  CartaApi,
  CartaEnMesaApi,
  CartaReveladaRival,
  DeltaLugar,
  EstadoPartidaApi,
  EstadoRondaPartida,
  GanadorPartida,
  HabilidadApi,
  JugadorTablero,
  LadoPartida,
  LugarPartida,
  NombreLugar,
  PorLugar,
  PuntajeLugar,
  ResultadoPartidaApi,
  ResultadoRonda,
  ResultadoRondaApi,
  ResultadoZonaRonda,
  ZonaPartidaApi,
  ZonaTablero,
} from '@modelos/partida.model';

/** Fotos de la zona con rutas absolutas cuando el backend no mande `imagenUrl` o falle la carga. */
const IMAGEN_ZONA_RESPALDO_IZQ = '/imagenes/zona-generica.svg';
const IMAGEN_ZONA_RESPALDO_DER = '/imagenes/zona-generica-derecha.svg';

/**
 * URLs de Cloudinary registradas en la base de datos que devuelven HTTP 404 (assets expirados o borrados).
 */
const URLS_404_CLOUDINARY = new Set([
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792861798/Pixel_Glam.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792861798/Boutique_de_Belleza.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792861314/Arcade_Central.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792861314/Taberna_de_Rol.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792861313/Cyber_Lounge.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797102/refugio_de_sabores.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797102/Ritmo_Urbano.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797102/Nexo_Digital.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792861799/Acuarela_Essence.jpg',
  'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792861799/Minimal_Studio.jpg',
]);

/**
 * Fotos reales y activas (HTTP 200 en Cloudinary) del catálogo para zonas cuya URL remota quedó inaccesible o vino nula.
 */
const FOTOS_ZONAS_ACTIVAS: Readonly<Record<string, string>> = {
  // Catálogo oficial de zonas activas
  'villa pasta': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797102/CASA_DELLA_PASTA_COMIDA.jpg',
  'distrito sonoro': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797102/Distrito_Sonoro.jpg',
  'vortex central': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882710/Vortex_Zona.jpg',
  'harmony hub': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882711/harmony_zona.jpg',
  'atelier zona': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882714/atelier_zona.jpg',
  'aura plaza': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882716/Aura_Zona.jpg',
  'axis center': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882718/Axis_zona.jpg',
  'tierra warm': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944693/zona_tierra_warm.jpg',
  'sonorum': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039833/sonorum_zona.jpg',
  'aura & brio': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792887041/abd30047-37c9-41c2-9fcc-6f086ec7584f.jpg',
  'aura y brio': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792887041/abd30047-37c9-41c2-9fcc-6f086ec7584f.jpg',
  'valiant studio': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793069105/valiant_zona.jpg',
  'ambrosia almacen & cafe': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070580/ambrosia_zona.jpg',
  'ambrosia almacen y cafe': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070580/ambrosia_zona.jpg',
  'atelier baronet': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793071417/Baronet_zona.jpg',
  'mundo lumex': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112703/lumex_zona.jpg',
  'galeria vitrea': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124339/V%C3%ADtrea_Cobalto_zona.jpg',
  // Zonas legacy de partidas anteriores
  'pixel glam': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882714/atelier_zona.jpg',
  'boutique de belleza': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792887041/abd30047-37c9-41c2-9fcc-6f086ec7584f.jpg',
  'arcade central': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882710/Vortex_Zona.jpg',
  'taberna de rol': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882710/Vortex_Zona.jpg',
  'cyber lounge': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882710/Vortex_Zona.jpg',
  'refugio de sabores': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797101/El_horno_de_maialia.jpg',
  'ritmo urbano': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797102/Distrito_Sonoro.jpg',
  'nexo digital': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882718/Axis_zona.jpg',
  'acuarela essence': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944693/zona_tierra_warm.jpg',
  'minimal studio': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944693/zona_tierra_warm.jpg',
  'plaza central': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882711/harmony_zona.jpg',
  'estadio': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882718/Axis_zona.jpg',
  'universidad': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792882716/Aura_Zona.jpg',
  'barrio': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792797102/CASA_DELLA_PASTA_COMIDA.jpg',
};

/** Clave de `localStorage` con la partida activa, para reconectar al recargar. */
const CLAVE_PARTIDA = 'faltauna_partida_activa';

/** Cada cuánto se pide el estado completo al servidor. */
const MS_POLLING = 5000;
/** Cada cuánto se avisa al servidor que el jugador sigue conectado. */
const MS_LATIDO = 20000;

const normalizar = (valor: string | null | undefined): string =>
  typeof valor === 'string'
    ? valor
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    : '';

const zonaVacia = (lugar: NombreLugar = 'izquierda'): ZonaTablero => ({
  id: 0,
  zonaPartidaId: 0,
  nombre: '',
  imagenUrl: lugar === 'derecha' ? IMAGEN_ZONA_RESPALDO_DER : IMAGEN_ZONA_RESPALDO_IZQ,
  efecto: { categoria: CATEGORIA_POR_DEFECTO, bonus: 0 },
  poderPropio: 0,
  poderRival: 0,
  bonusPorCategoria: {},
  ganador: 'empate',
  efectosCategoria: [],
});

const LUGARES_VACIOS: PorLugar<LugarPartida> = {
  izquierda: { zona: zonaVacia('izquierda'), rival: [], propio: [] },
  derecha: { zona: zonaVacia('derecha'), rival: [], propio: [] },
};


const PUNTAJES_VACIOS: PorLugar<PuntajeLugar> = {
  izquierda: { propio: 0, rival: 0, estadoPropio: 'empate', estadoRival: 'empate' },
  derecha: { propio: 0, rival: 0, estadoPropio: 'empate', estadoRival: 'empate' },
};

const DELTAS_VACIOS: PorLugar<DeltaLugar> = {
  izquierda: { propio: 0, rival: 0 },
  derecha: { propio: 0, rival: 0 },
};

/** Carta bajada a la mesa, ya adaptada al modelo del tablero. */
interface CartaMesaVista {
  readonly carta: Carta;
  readonly zonaPartidaId: number | null;
  readonly lado: LadoPartida;
  /** Slot del lugar (0..5), o null si el servidor no especificó índice. */
  readonly slot: number | null;
  /** Lugar físico ('izquierda' | 'derecha') donde se jugó la carta. Inmutable tras la rotación. */
  readonly lugar: NombreLugar;
}

/** Jugada pendiente en la cola secuencial. */
interface JugadaEncolada {
  readonly id: string;
  readonly tipo?: 'jugar' | 'retirar';
  readonly carta: Carta;
  readonly lugar: NombreLugar;
  readonly indice: number;
  readonly costo: number;
  readonly zonaPartidaId: number;
  readonly partidaId: number;
  readonly ronda: number;
  readonly claveIdempotencia: string;
  readonly timestamp: number;
}

/** Estado real (contra el bot o PvP) que consume el tablero. */
interface EstadoReal {
  readonly partidaId: number;
  readonly estado: string;
  readonly fase: string;
  readonly ronda: number;
  readonly rondasTotales: number;
  readonly puntosMaximos: number;
  readonly segundosIniciales: number;
  readonly momentoReferencia: number;
  readonly segundosTotales?: number;
  readonly finDeRondaMs: number | null;
  readonly desfaseServidorMs: number;
  readonly ticketsActuales: number;
  readonly ticketsMaximos: number;
  readonly puntosPropio: number;
  readonly puntosRival: number;
  readonly listo: boolean;
  readonly rivalListo: boolean;
  readonly esBotRival: boolean;
  readonly esMiTurno: boolean;
  readonly nombrePropio: string;
  readonly avatarPropio: string | null;
  readonly nombreRival: string;
  readonly avatarRival: string | null;
  readonly cartasManoRival: number;
  readonly mano: readonly Carta[];
  readonly cartasMesa: readonly CartaMesaVista[];
  readonly zonas: PorLugar<ZonaTablero>;
  readonly terminada: boolean;
  /** Ronda del último resultado aplicado, para no repetir los deltas. */
  readonly resultadoRonda: number | null;
  /**
   * Mapa `zonaPartidaId → NombreLugar` calculado en `aplicarEstado`.
   * Incluye todas las zonas conocidas (activas + rotadas) para que las
   * cartas ya jugadas permanezcan en su lugar físico tras una rotación.
   */
  readonly mapaZonaLugar: ReadonlyMap<number, NombreLugar>;
}

const estadoPuntaje = (ganador: GanadorPartida): 'ganando' | 'perdiendo' | 'empate' =>
  ganador === 'propio' ? 'ganando' : ganador === 'rival' ? 'perdiendo' : 'empate';

const invertirPuntaje = (
  estado: 'ganando' | 'perdiendo' | 'empate',
): 'ganando' | 'perdiendo' | 'empate' =>
  estado === 'ganando' ? 'perdiendo' : estado === 'perdiendo' ? 'ganando' : 'empate';

/**
 * Fachada de la partida.
 *
 * La galería de componentes y el tablero de muestra siguen funcionando porque
 * la fachada arranca en **modo mock** y delega en `PartidaEstadoService`.
 *
 * Cuando se crea o recupera una partida, pasa a **modo real**: el estado del
 * servidor es la única fuente de verdad. El servicio no calcula puntajes,
 * tickets, ganadores de zona ni progreso a 100; solo adapta el contrato a los
 * modelos del tablero y sincroniza (heartbeat + polling).
 */
@Injectable({ providedIn: 'root' })
export class PartidaServicio {
  private readonly partidaApi = inject(PartidaApiService);
  private readonly mock = inject(PartidaEstadoService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly modoRealSignal = signal(false);
  private readonly estadoRealSignal = signal<EstadoReal | null>(null);
  private readonly deltasSignal = signal<PorLugar<DeltaLugar>>(DELTAS_VACIOS);
  private readonly anuncioSignal = signal('');
  private readonly segundosSignal = signal(0);
  private readonly cargandoSignal = signal(false);
  private readonly enviandoCartaSignal = signal(false);
  private readonly confirmandoSignal = signal(false);
  private readonly resultadoSignal = signal<ResultadoRonda | null>(null);
  private readonly resultadoFinalSignal = signal<ResultadoPartidaApi | null>(null);
  private readonly historialRondasSignal = signal<readonly ResultadoRonda[]>([]);
  private readonly errorSignal = signal<string | null>(null);
  private readonly rondaCerradaSignal = signal(false);
  private readonly cartasConfirmadasRonda = new Set<number>();

  private temporizador?: ReturnType<typeof setInterval>;
  private latido?: ReturnType<typeof setInterval>;
  private consulta?: ReturnType<typeof setInterval>;
  private sincronizando = false;
  /** Invalida respuestas que llegan después de abandonar o cambiar de partida. */
  private epoca = 0;
  private readonly clavesEnCurso = new Map<string, { firma: string; clave: string }>();
  private readonly colaJugadas: JugadaEncolada[] = [];
  private jugandoEnCurso = false;
  private ultimaJugadaTimestamp = 0;
  private pendienteFinalizar = false;
  private secuenciaJugadas = 0;
  private ultimoPollingTimestamp = 0;
  /**
   * Registro inmutable del lugar físico ('izquierda' | 'derecha') y slot (0..5)
   * de cada carta en la mesa durante la partida (solución transitoria de estabilidad).
   */
  private readonly ubicacionFijaCartas = new Map<number | string, { lugar: NombreLugar; slot: number }>();

  private readonly escuchaVisibilidad = (): void => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      this.sincronizarEstado(false);
    }
  };

  /** `true` cuando hay una partida real (backend). */
  readonly modoReal = this.modoRealSignal.asReadonly();
  readonly partidaId = computed(() => this.estadoRealSignal()?.partidaId ?? null);
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly resultadoRonda = this.resultadoSignal.asReadonly();
  readonly resultadoFinal = this.resultadoFinalSignal.asReadonly();
  readonly historialRondas = this.historialRondasSignal.asReadonly();
  /** `true` mientras hay una acción viajando al servidor. */
  readonly enviandoCarta = this.enviandoCartaSignal.asReadonly();
  /** `true` mientras se está cerrando la ronda o abandonando. */
  readonly confirmando = this.confirmandoSignal.asReadonly();
  /** La partida terminó (no se puede seguir jugando). */
  readonly terminada = computed(() => {
    if (this.modoRealSignal()) {
      return this.estadoRealSignal()?.terminada ?? false;
    }
    return this.mock.terminada();
  });
  /** El jugador ganó la partida (`null` si sigue en curso o terminó empatada). */
  readonly gane = computed(() => {
    if (!this.modoRealSignal()) {
      return this.mock.terminada() ? true : null;
    }
    const fin = this.resultadoFinalSignal();
    if (fin && fin.ganador) {
      if (fin.ganador === 'empate') {
        return null;
      }
      return fin.ganador === 'propio';
    }
    return this.resultadoSignal()?.gane ?? null;
  });

  readonly lugares = computed<PorLugar<LugarPartida>>(() => {
    if (!this.modoRealSignal()) {
      return this.mock.lugares();
    }

    const estado = this.estadoRealSignal();

    if (!estado) {
      return LUGARES_VACIOS;
    }

    return {
      izquierda: this.construirLugar(estado, 'izquierda'),
      derecha: this.construirLugar(estado, 'derecha'),
    };
  });

  /** Puntajes y ganador de zona tal como los resolvió el servidor. */
  readonly puntajes = computed<PorLugar<PuntajeLugar>>(() => {
    if (!this.modoRealSignal()) {
      return this.mock.puntajes();
    }

    const estado = this.estadoRealSignal();

    if (!estado) {
      return PUNTAJES_VACIOS;
    }

    const calcular = (lugar: NombreLugar): PuntajeLugar => {
      const zona = estado.zonas[lugar];
      const estadoPropio = estadoPuntaje(zona.ganador ?? 'empate');

      return {
        propio: zona.poderPropio,
        rival: zona.poderRival,
        estadoPropio,
        estadoRival: invertirPuntaje(estadoPropio),
      };
    };

    return { izquierda: calcular('izquierda'), derecha: calcular('derecha') };
  });

  readonly deltas = computed<PorLugar<DeltaLugar>>(() =>
    this.modoRealSignal() ? this.deltasSignal() : this.mock.deltas(),
  );

  /** La rotación de zonas la decide el servidor y hoy no se informa. */
  readonly rotaciones = computed(() => (this.modoRealSignal() ? 0 : this.mock.rotaciones()));

  readonly anuncio = computed(() =>
    this.modoRealSignal() ? this.anuncioSignal() : this.mock.anuncio(),
  );

  readonly estadoRonda = computed<EstadoRondaPartida>(() => {
    if (!this.modoRealSignal()) {
      return this.mock.estadoRondaMock();
    }

    if (this.confirmandoSignal()) {
      return 'resolviendo';
    }

    const estado = this.estadoRealSignal();

    if (!estado) {
      return 'jugando';
    }

    if (estado.terminada || estado.fase === 'revelando' || estado.fase === 'resuelto') {
      return 'resolviendo';
    }

    if (estado.listo) {
      return 'esperando';
    }

    return 'jugando';
  });

  readonly resolviendo = computed(() => this.estadoRonda() === 'resolviendo');

  /** Número de ronda actual. */
  readonly turno = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.ronda ?? 1) : this.mock.turno(),
  );

  /** Cantidad total de rondas definida por el servidor. */
  readonly rondasTotales = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.rondasTotales ?? 6) : 6,
  );

  /** Puntaje máximo de la partida (hoy 100). */
  readonly puntosMaximos = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.puntosMaximos ?? 100) : 100,
  );

  readonly segundosRestantes = computed(() =>
    this.modoRealSignal() ? this.segundosSignal() : this.mock.segundosRestantes(),
  );

  /** Segundos totales asignados a la ronda por el servidor. */
  readonly segundosTotales = computed<number | undefined>(() =>
    this.modoRealSignal() ? this.estadoRealSignal()?.segundosTotales : 300,
  );

  /** Tickets de recurso disponibles. */
  readonly ticketsPropio = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.ticketsActuales ?? 0) : this.mock.ticketsPropio(),
  );

  /** Máximo de tickets de la ronda, definido por el servidor. */
  readonly ticketsMaximos = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.ticketsMaximos ?? 1) : this.mock.ticketsMaximos(),
  );

  readonly barraPropia = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.puntosPropio ?? 0) : this.mock.barraPropia(),
  );

  readonly barraRival = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.puntosRival ?? 0) : this.mock.barraRival(),
  );

  /**
   * Puntos que sumó cada lado en la ronda resuelta, para el indicador flotante
   * de las barras generales. Sale del resultado del servidor y no depende de
   * que las zonas sigan siendo las mismas después de rotar.
   */
  readonly deltaPuntosPropio = computed<number | null>(() => this.deltaPuntos('propio'));
  readonly deltaPuntosRival = computed<number | null>(() => this.deltaPuntos('rival'));

  readonly jugadores = computed<{ propio: JugadorTablero; rival: JugadorTablero }>(() => {
    if (!this.modoRealSignal()) {
      return { propio: JUGADORES_MOCK.propio, rival: JUGADORES_MOCK.rival };
    }

    const estado = this.estadoRealSignal();

    if (!estado) {
      return { propio: JUGADORES_MOCK.propio, rival: JUGADORES_MOCK.rival };
    }

    return {
      propio: { nombre: estado.nombrePropio, avatarUrl: estado.avatarPropio },
      rival: { nombre: estado.nombreRival, avatarUrl: estado.avatarRival, esBot: estado.esBotRival },
    };
  });

  readonly rivalListo = computed(() => this.estadoRealSignal()?.rivalListo ?? false);
  readonly rivalEsBot = computed(() => this.estadoRealSignal()?.esBotRival ?? true);
  readonly propioListo = computed(() => this.estadoRealSignal()?.listo ?? false);
  readonly esMiTurno = computed(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.esMiTurno ?? true) : true,
  );

  readonly manoPropia = computed<readonly Carta[]>(() =>
    this.modoRealSignal() ? (this.estadoRealSignal()?.mano ?? []) : this.mock.manoPropia(),
  );

  /** Cantidad de cartas en la mano del rival, informada por el servidor. */
  readonly cartasManoRival = computed(() =>
    this.modoRealSignal()
      ? (this.estadoRealSignal()?.cartasManoRival ?? 0)
      : this.mock.cartasManoRival(),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.detenerSincronizacion());
  }

  /* ───────────────────────────── Acciones ───────────────────────────── */

  /**
   * Crea una partida contra el bot con el mazo indicado.
   *
   * El `POST` devuelve el estado completo, así que no hace falta una segunda
   * lectura. Si el servidor responde con la partida ya terminada, no arranca
   * la sincronización.
   */
  iniciarContraBot(mazoId: number): Observable<boolean> {
    if (this.cargandoSignal() || !Number.isInteger(mazoId) || mazoId <= 0) {
      return of(false);
    }

    const epoca = ++this.epoca;

    this.sincronizando = false;
    this.cargandoSignal.set(true);
    this.errorSignal.set(null);
    this.resultadoSignal.set(null);
    this.deltasSignal.set(DELTAS_VACIOS);
    this.anuncioSignal.set('');
    this.rondaCerradaSignal.set(false);

    return this.partidaApi.iniciarContraBot(mazoId).pipe(
      tap((estado) => {
        if (!this.esEpocaActual(epoca)) {
          return;
        }

        this.estadoRealSignal.set(null);
        this.resultadoSignal.set(null);
        this.resultadoFinalSignal.set(null);
        this.historialRondasSignal.set([]);
        this.deltasSignal.set(DELTAS_VACIOS);
        this.rondaCerradaSignal.set(false);
        this.ubicacionFijaCartas.clear();
        this.cartasConfirmadasRonda.clear();
        this.modoRealSignal.set(true);
        this.aplicarEstado(estado);
        this.guardarPartidaId(estado.partidaId);
        this.anuncioSignal.set(
          this.esFinal(estado)
            ? 'La partida terminó.'
            : 'Partida iniciada contra el bot. Bajá tus cartas y finalizá el turno.',
        );
        this.cargandoSignal.set(false);

        if (!this.esFinal(estado)) {
          this.iniciarSincronizacion();
        }
      }),
      map(() => true),
      catchError((error: unknown) => {
        if (!this.esEpocaActual(epoca)) {
          return of(false);
        }

        this.cargandoSignal.set(false);
        this.registrarError(error, false);

        return of(false);
      }),
    );
  }

  /**
   * Reconecta con la partida guardada en `localStorage`.
   *
   * Si el servidor dice que la partida no existe, borra la referencia. Un
   * error de red no la borra: se puede reintentar al volver a entrar.
   */
  reconectar(): Observable<boolean> {
    const guardada = this.leerPartidaId();
    const partidaId = guardada ?? this.estadoRealSignal()?.partidaId ?? null;

    if (!partidaId) {
      this.limpiarEstado();
      return of(false);
    }

    const epoca = ++this.epoca;

    this.sincronizando = false;
    this.cargandoSignal.set(true);
    this.errorSignal.set(null);

    return this.partidaApi.obtenerEstado(partidaId).pipe(
      switchMap((estado) => {
        if (!this.esEpocaActual(epoca)) {
          return of(false);
        }

        if (this.esFinal(estado)) {
          this.borrarPartidaId();
          this.limpiarEstado();
          this.cargandoSignal.set(false);
          return of(false);
        }

        this.estadoRealSignal.set(null);
        this.resultadoSignal.set(null);
        this.resultadoFinalSignal.set(null);
        this.historialRondasSignal.set([]);
        this.deltasSignal.set(DELTAS_VACIOS);
        this.rondaCerradaSignal.set(false);
        this.ubicacionFijaCartas.clear();
        this.cartasConfirmadasRonda.clear();
        this.modoRealSignal.set(true);
        this.aplicarEstado(estado);
        this.guardarPartidaId(estado.partidaId);
        this.anuncioSignal.set('Partida recuperada.');
        this.cargandoSignal.set(false);

        if (!this.esFinal(estado)) {
          this.iniciarSincronizacion();
        }

        return of(true);
      }),
      catchError((error: unknown) => {
        if (!this.esEpocaActual(epoca)) {
          return of(false);
        }

        this.cargandoSignal.set(false);

        if (this.statusDe(error) === 404 || this.statusDe(error) === 403) {
          this.limpiarEstado();
        } else {
          this.registrarError(error, false);
        }

        return of(false);
      }),
    );
  }

  /** Abandona la partida (si sigue en curso) y limpia el estado local. */
  abandonarPartida(): void {
    const estado = this.estadoRealSignal();

    if (this.modoRealSignal() && estado && !estado.terminada) {
      const clave = this.clavePara('abandonar', String(estado.partidaId));

      this.partidaApi
        .abandonar(estado.partidaId, clave)
        .pipe(
          tap(() => this.olvidarClave('abandonar')),
          catchError(() => EMPTY),
        )
        .subscribe();
    }

    this.limpiarEstado();
  }

  /**
   * Vuelve al modo mock sin borrar la partida guardada.
   *
   * Lo usa la galería de componentes: el tablero de muestra tiene que mostrar
   * la maqueta aunque haya una partida real en curso.
   */
  modoGaleria(): void {
    this.epoca += 1;
    this.colaJugadas.length = 0;
    this.jugandoEnCurso = false;
    this.pendienteFinalizar = false;
    this.ultimaJugadaTimestamp = 0;
    this.secuenciaJugadas = 0;
    this.modoRealSignal.set(false);
  }

  /**
   * Prepara la maqueta guionada del tutorial. Solo funciona en modo mock: no
   * crea ni modifica partidas reales.
   */
  prepararEscenarioTutorial(escenario: EscenarioPartidaTutorial): void {
    this.modoGaleria();
    this.mock.prepararEscenarioTutorial(escenario);
  }

  /** Cierra la ronda guionada del tutorial (solo mock). */
  cerrarRondaGuionadaTutorial(cartaRival: Carta, lugar: NombreLugar): void {
    if (this.modoRealSignal()) {
      return;
    }

    this.mock.cerrarRondaGuionadaTutorial(cartaRival, lugar);
  }

  /** Actualiza la mano del tutorial con cartas reales del inventario (solo mock). */
  actualizarManoTutorial(cartas: readonly Carta[]): void {
    if (this.modoRealSignal()) {
      return;
    }

    this.mock.actualizarManoTutorial(cartas);
  }

  /** Restaura la maqueta original del tablero al salir del tutorial (solo mock). */
  restaurarEscenarioMock(): void {
    if (this.modoRealSignal()) {
      return;
    }

    this.mock.restaurarEscenario();
  }

  /** Salta la partida a las rondas finales (5 y 6) con 5 tickets (solo mock). */
  saltarARondasDecisivasTutorial(): void {
    if (this.modoRealSignal()) {
      return;
    }

    this.mock.saltarARondasDecisivasTutorial();
  }

  /** Simula el turno del bot en el juego libre contra la máquina (solo mock). */
  simularTurnoPracticaBot(): void {
    if (this.modoRealSignal()) {
      return;
    }

    this.mock.simularTurnoPracticaBot();
  }

  /**
   * Baja una carta a la mesa con actualización optimista inmediata
   * y encolado secuencial para evitar condiciones de carrera o rechazos del servidor.
   */
  jugarCarta(carta: Carta, lugar: NombreLugar, indice: number): boolean {
    if (!this.modoRealSignal()) {
      return this.mock.jugarCarta(carta, lugar, indice);
    }

    const estado = this.estadoRealSignal();

    if (
      !estado ||
      estado.terminada ||
      // Bloquear basándose en listo/fase solo cuando NO es el turno del usuario.
      // Cuando es el turno del usuario, permitir jugar aunque el rival ya confirmó.
      (estado.listo || estado.fase !== 'jugando') && !this.esMiTurno() ||
      this.confirmandoSignal() ||
      this.pendienteFinalizar
    ) {
      return false;
    }

    const enMano = estado.mano.find(
      (item) => item.id === carta.id || item.cartaPartidaId === carta.cartaPartidaId,
    );

    if (!enMano || enMano.jugable === false || enMano.cartaId === undefined) {
      return false;
    }

    const zona = estado.zonas[lugar];

    if (
      indice < 0 ||
      indice >= SLOTS_POR_LADO ||
      zona.zonaPartidaId <= 0 ||
      estado.cartasMesa.some(
        (item) =>
          item.lado === 'propio' &&
          item.zonaPartidaId === zona.zonaPartidaId &&
          item.slot === indice,
      )
    ) {
      return false;
    }

    const costo = enMano.atributoIzquierdo ?? 0;
    if (costo > estado.ticketsActuales) {
      return false;
    }

    const cartaPartidaId = enMano.cartaPartidaId;
    const ahora = Date.now();
    const firma = [
      estado.partidaId,
      estado.ronda,
      cartaPartidaId ?? enMano.cartaId,
      zona.zonaPartidaId,
      indice,
    ].join(':');
    const clave = this.clavePara('jugar', firma);

    // Evitar duplicados si la misma clave ya está encolada
    const yaEncolada = this.colaJugadas.some((j) => j.claveIdempotencia === clave);
    if (yaEncolada) {
      if (typeof ngDevMode !== 'undefined' && ngDevMode) {
        console.info('[PartidaServicio] Se descartó jugada idéntica o ya encolada', {
          cartaId: enMano.cartaId,
          cartaPartidaId,
          zonaPartidaId: zona.zonaPartidaId,
          indice,
          clave,
        });
      }
      return false;
    }

    // 1. Actualización optimista inmediata en el cliente
    const nuevoTicket = Math.max(0, estado.ticketsActuales - costo);
    const nuevaMano = estado.mano
      .filter((item) => {
        if (enMano.cartaPartidaId != null && item.cartaPartidaId != null) {
          return item.cartaPartidaId !== enMano.cartaPartidaId;
        }
        return item.id !== enMano.id;
      })
      .map((item) => ({
        ...item,
        jugable: (item.atributoIzquierdo ?? 0) <= nuevoTicket,
      }));

    const cartaParaMesa: CartaMesaVista = {
      carta: {
        ...enMano,
        oculta: false,
      },
      lado: 'propio',
      zonaPartidaId: zona.zonaPartidaId,
      slot: indice,
      lugar,
    };

    if (cartaPartidaId != null) {
      this.ubicacionFijaCartas.set(cartaPartidaId, { lugar, slot: indice });
    }
    if (enMano.cartaId != null) {
      this.ubicacionFijaCartas.set(`cid-${enMano.cartaId}`, { lugar, slot: indice });
    }
    if (enMano.id != null) {
      this.ubicacionFijaCartas.set(`cid-${enMano.id}`, { lugar, slot: indice });
    }

    const nuevasCartasMesa = [...estado.cartasMesa, cartaParaMesa];
    const poderCarta = enMano.poderBase ?? enMano.atributoDerecho ?? 0;
    const nuevasZonas = {
      ...estado.zonas,
      [lugar]: {
        ...zona,
        poderPropio: zona.poderPropio + poderCarta,
      },
    };

    const estadoOptimista: EstadoReal = {
      ...estado,
      mano: nuevaMano,
      cartasMesa: nuevasCartasMesa,
      ticketsActuales: nuevoTicket,
      zonas: nuevasZonas,
    };

    this.estadoRealSignal.set(estadoOptimista);
    this.anuncioSignal.set(`${carta.nombre} está en la mesa.`);
    this.errorSignal.set(null);
    this.deltasSignal.set(DELTAS_VACIOS);

    // 2. Encolado secuencial de la jugada
    const jugada: JugadaEncolada = {
      id: `jugada-${ahora}-${this.generarId()}`,
      carta: enMano,
      lugar,
      indice,
      costo,
      zonaPartidaId: zona.zonaPartidaId,
      partidaId: estado.partidaId,
      ronda: estado.ronda,
      claveIdempotencia: clave,
      timestamp: ahora,
    };

    this.secuenciaJugadas += 1;
    this.ultimaJugadaTimestamp = ahora;
    this.colaJugadas.push(jugada);

    if (!this.jugandoEnCurso) {
      this.procesarSiguienteJugada();
    }

    return true;
  }

  /**
   * Procesa las jugadas encoladas de manera estrictamente secuencial.
   */
  private procesarSiguienteJugada(): void {
    if (!this.modoRealSignal()) {
      return;
    }

    if (this.colaJugadas.length === 0) {
      this.jugandoEnCurso = false;
      this.enviandoCartaSignal.set(false);

      if (this.pendienteFinalizar) {
        this.pendienteFinalizar = false;
        this.cerrarRonda();
      }
      return;
    }

    this.jugandoEnCurso = true;
    this.enviandoCartaSignal.set(true);

    const jugada = this.colaJugadas[0];
    const epoca = this.epoca;
    const momentoEnvio = Date.now();

    if (jugada.tipo === 'retirar') {
      const cartaPartidaId =
        jugada.carta.cartaPartidaId ??
        (typeof jugada.carta.id === 'number' ? jugada.carta.id : 0);

      this.partidaApi
        .retirarCarta(jugada.partidaId, cartaPartidaId, jugada.claveIdempotencia)
        .pipe(
          tap((nuevoEstado) => {
            if (!this.esEpocaActual(epoca) || !this.esPartidaActual(jugada.partidaId)) {
              return;
            }

            this.olvidarClave('retirar');
            this.olvidarClavesDeCarta(cartaPartidaId, jugada.carta.id);

            const idx = this.colaJugadas.findIndex((j) => j.id === jugada.id);
            if (idx !== -1) {
              this.colaJugadas.splice(idx, 1);
            }

            if (this.colaJugadas.length === 0) {
              this.aplicarEstado(nuevoEstado);
            } else {
              this.reconciliarEstadoConCola(nuevoEstado);
            }

            this.procesarSiguienteJugada();
          }),
          catchError((error: unknown) => {
            if (!this.esEpocaActual(epoca)) {
              return EMPTY;
            }

            this.olvidarClave('retirar');
            this.olvidarClavesDeCarta(cartaPartidaId, jugada.carta.id);

            const idx = this.colaJugadas.findIndex((j) => j.id === jugada.id);
            if (idx !== -1) {
              this.colaJugadas.splice(idx, 1);
            }

            this.registrarError(error, false);
            const consulta$ = this.partidaApi.obtenerEstado(jugada.partidaId);
            if (!consulta$) {
              this.procesarSiguienteJugada();
              return EMPTY;
            }

            return consulta$.pipe(
              tap((estadoServidor) => {
                if (this.esEpocaActual(epoca) && this.esPartidaActual(jugada.partidaId)) {
                  if (this.colaJugadas.length === 0) {
                    this.aplicarEstado(estadoServidor);
                  } else {
                    this.reconciliarEstadoConCola(estadoServidor);
                  }
                }
                this.procesarSiguienteJugada();
              }),
              catchError(() => {
                this.procesarSiguienteJugada();
                return EMPTY;
              }),
            );
          }),
        )
        .subscribe();
      return;
    }

    if (typeof ngDevMode !== 'undefined' && ngDevMode) {
      console.info('[PartidaJugada] Enviando jugada:', {
        jugadaId: jugada.id,
        clave: jugada.claveIdempotencia,
        partidaId: jugada.partidaId,
        ronda: jugada.ronda,
        cartaId: jugada.carta.cartaId,
        cartaPartidaId: jugada.carta.cartaPartidaId,
        nombre: jugada.carta.nombre,
        zonaPartidaId: jugada.zonaPartidaId,
        lugar: jugada.lugar,
        indice: jugada.indice,
        momentoEnvio,
      });
    }

    this.partidaApi
      .jugarCarta(
        jugada.partidaId,
        {
          cartaId: jugada.carta.cartaId!,
          cartaPartidaId: jugada.carta.cartaPartidaId,
          zonaPartidaId: jugada.zonaPartidaId,
          indice: jugada.indice,
          numeroRonda: jugada.ronda,
        },
        jugada.claveIdempotencia,
      )
      .pipe(
        tap((nuevoEstado) => {
          if (!this.esEpocaActual(epoca) || !this.esPartidaActual(jugada.partidaId)) {
            return;
          }

          const momentoRespuesta = Date.now();
          if (typeof ngDevMode !== 'undefined' && ngDevMode) {
            console.info('[PartidaJugada] Jugada confirmada por servidor:', {
              jugadaId: jugada.id,
              clave: jugada.claveIdempotencia,
              latenciaMs: momentoRespuesta - momentoEnvio,
              ronda: nuevoEstado.ronda,
              cartasEnMesa: nuevoEstado.cartasEnMesa?.length,
              mano: nuevoEstado.manoPropia?.length,
            });
          }

          this.olvidarClave('jugar');

          const idx = this.colaJugadas.findIndex((j) => j.id === jugada.id);
          if (idx !== -1) {
            this.colaJugadas.splice(idx, 1);
          }

          if (this.colaJugadas.length === 0) {
            this.aplicarEstado(nuevoEstado);
          } else {
            this.reconciliarEstadoConCola(nuevoEstado);
          }

          this.procesarSiguienteJugada();
        }),
        catchError((error: unknown) => {
          if (!this.esEpocaActual(epoca)) {
            return EMPTY;
          }

          const momentoRespuesta = Date.now();
          const status = this.statusDe(error);
          const mensajeError = this.mensajeDeError(error);

          if (typeof ngDevMode !== 'undefined' && ngDevMode) {
            console.warn('[PartidaJugada] Error en jugada:', {
              jugadaId: jugada.id,
              clave: jugada.claveIdempotencia,
              latenciaMs: momentoRespuesta - momentoEnvio,
              status,
              mensaje: mensajeError,
              error,
            });
          }

          this.olvidarClave('jugar');
          if (status !== null && status !== undefined && status >= 400 && status < 500) {
            this.olvidarClavesDeCarta(jugada.carta.cartaPartidaId, jugada.carta.cartaId);
          }

          const idx = this.colaJugadas.findIndex((j) => j.id === jugada.id);
          if (idx !== -1) {
            this.colaJugadas.splice(idx, 1);
          }

          // Ante cualquier rechazo o respuesta ambigua, el servidor es la autoridad:
          // Consultamos el estado real para saber si la carta realmente quedó en la mesa o en la mano.
          const consulta$ = this.partidaApi.obtenerEstado(jugada.partidaId);
          if (!consulta$) {
            this.revertirJugada(jugada);
            this.registrarError(error, false);
            this.procesarSiguienteJugada();
            return EMPTY;
          }

          return consulta$.pipe(
            tap((estadoServidor) => {
              if (!this.esEpocaActual(epoca) || !this.esPartidaActual(jugada.partidaId)) {
                return;
              }

              const cartaPartidaId = jugada.carta.cartaPartidaId;
              const estaEnMesaServidor = (estadoServidor.cartasEnMesa ?? []).some(
                (c) =>
                  c.lado === 'propio' &&
                  (cartaPartidaId != null
                    ? c.cartaPartidaId === cartaPartidaId || c.carta?.cartaId === jugada.carta.cartaId
                    : c.carta?.cartaId === jugada.carta.cartaId),
              );

              const estaEnManoServidor = (estadoServidor.manoPropia ?? []).some(
                (m) =>
                  (cartaPartidaId != null && m.cartaPartidaId === cartaPartidaId) ||
                  m.carta?.cartaId === jugada.carta.cartaId,
              );

              if (typeof ngDevMode !== 'undefined' && ngDevMode) {
                console.info('[PartidaJugada] Resultado de reconciliación tras error:', {
                  jugadaId: jugada.id,
                  estaEnMesaServidor,
                  estaEnManoServidor,
                  cartasEnMesa: estadoServidor.cartasEnMesa?.length,
                  cartasMano: estadoServidor.manoPropia?.length,
                });
              }

              // Aplicar estado autoritativo primero
              if (this.colaJugadas.length === 0) {
                this.aplicarEstado(estadoServidor);
              } else {
                this.reconciliarEstadoConCola(estadoServidor);
              }

              if (estaEnMesaServidor) {
                // El servidor ya la tiene en mesa: NO vuelve a la mano.
                this.errorSignal.set(null);
                if (this.esErrorCartaNoEnMano(error)) {
                  toast.info('La jugada ya había sido registrada en el servidor.');
                }
              } else if (estaEnManoServidor) {
                // El servidor confirmó que sigue en la mano: recién aquí vuelve a la mano
                this.registrarError(error, false);
                this.anuncioSignal.set(`${jugada.carta.nombre} no se pudo jugar: vuelve a tu mano.`);
              } else {
                this.registrarError(error, false);
              }

              this.procesarSiguienteJugada();
            }),
            catchError(() => {
              if (!this.esEpocaActual(epoca)) {
                return EMPTY;
              }
              // Si falla la consulta de red, registrar error
              this.registrarError(error, false);
              this.procesarSiguienteJugada();
              return EMPTY;
            }),
          );
        }),
      )
      .subscribe();
  }

  /**
   * Helper para detectar si el error del servidor indica que la carta ya no está en la mano.
   */
  private esErrorCartaNoEnMano(error: unknown): boolean {
    const mensaje = normalizar(this.mensajeDeError(error));
    return (
      mensaje.includes('no esta en tu mano') ||
      mensaje.includes('no se encuentra en la mano') ||
      mensaje.includes('ya no esta en la mano') ||
      mensaje.includes('ya fue jugada') ||
      mensaje.includes('no tenes esta carta')
    );
  }

  /**
   * Aplica la respuesta del servidor preservando las cartas optimistas que siguen en cola.
   */
  private reconciliarEstadoConCola(servidorEstado: EstadoPartidaApi): void {
    this.aplicarEstado(servidorEstado);

    const estado = this.estadoRealSignal();
    if (!estado) {
      return;
    }

    let ticketsRestantes = estado.ticketsActuales;
    let manoRestante = [...estado.mano];
    let cartasMesaActualizadas = [...estado.cartasMesa];
    const zonasActualizadas = {
      izquierda: { ...estado.zonas.izquierda },
      derecha: { ...estado.zonas.derecha },
    };

    for (const jugada of this.colaJugadas) {
      if (jugada.tipo === 'retirar') {
        ticketsRestantes = Math.min(estado.ticketsMaximos, ticketsRestantes + jugada.costo);
        const estabaEnMesa = cartasMesaActualizadas.some(
          (c) =>
            c.lado === 'propio' &&
            ((jugada.carta.cartaPartidaId != null && c.carta.cartaPartidaId === jugada.carta.cartaPartidaId) ||
              c.carta.id === jugada.carta.id),
        );
        cartasMesaActualizadas = cartasMesaActualizadas.filter(
          (c) =>
            !(
              c.lado === 'propio' &&
              ((jugada.carta.cartaPartidaId != null && c.carta.cartaPartidaId === jugada.carta.cartaPartidaId) ||
                c.carta.id === jugada.carta.id)
            ),
        );

        const yaEnMano = manoRestante.some(
          (m) =>
            (jugada.carta.cartaPartidaId != null && m.cartaPartidaId === jugada.carta.cartaPartidaId) ||
            m.id === jugada.carta.id,
        );
        if (!yaEnMano) {
          manoRestante.push({ ...jugada.carta, jugable: true });
        }

        if (estabaEnMesa && jugada.lugar) {
          const poderCarta = jugada.carta.poderBase ?? jugada.carta.atributoDerecho ?? 0;
          zonasActualizadas[jugada.lugar].poderPropio = Math.max(
            0,
            zonasActualizadas[jugada.lugar].poderPropio - poderCarta,
          );
        }
        continue;
      }

      ticketsRestantes = Math.max(0, ticketsRestantes - jugada.costo);
      manoRestante = manoRestante.filter((item) => {
        if (jugada.carta.cartaPartidaId != null && item.cartaPartidaId != null) {
          return item.cartaPartidaId !== jugada.carta.cartaPartidaId;
        }
        return item.id !== jugada.carta.id;
      });

      const yaEnMesa = cartasMesaActualizadas.some(
        (c) =>
          c.lado === 'propio' &&
          c.zonaPartidaId === jugada.zonaPartidaId &&
          c.slot === jugada.indice,
      );
      if (!yaEnMesa) {
        cartasMesaActualizadas.push({
          carta: { ...jugada.carta, oculta: false },
          lado: 'propio',
          zonaPartidaId: jugada.zonaPartidaId,
          slot: jugada.indice,
          lugar: jugada.lugar,
        });
      }

      const poderCarta = jugada.carta.poderBase ?? jugada.carta.atributoDerecho ?? 0;
      zonasActualizadas[jugada.lugar].poderPropio += poderCarta;
    }

    manoRestante = manoRestante.map((item) => ({
      ...item,
      jugable: (item.atributoIzquierdo ?? 0) <= ticketsRestantes,
    }));

    this.estadoRealSignal.set({
      ...estado,
      ticketsActuales: ticketsRestantes,
      mano: manoRestante,
      cartasMesa: cartasMesaActualizadas,
      zonas: zonasActualizadas,
    });
  }

  /**
   * Revierte individualmente una jugada rechazada o cancelada sin afectar a las demás.
   */
  private revertirJugada(jugada: JugadaEncolada): void {
    const estado = this.estadoRealSignal();
    if (!estado) {
      return;
    }

    const nuevasCartasMesa = estado.cartasMesa.filter(
      (c) =>
        !(
          c.lado === 'propio' &&
          c.zonaPartidaId === jugada.zonaPartidaId &&
          c.slot === jugada.indice
        ),
    );

    const nuevoTicket = estado.ticketsActuales + jugada.costo;
    const nuevaMano = [
      ...estado.mano,
      { ...jugada.carta, jugable: true },
    ].map((item) => ({
      ...item,
      jugable: (item.atributoIzquierdo ?? 0) <= nuevoTicket,
    }));

    const poderCarta = jugada.carta.poderBase ?? jugada.carta.atributoDerecho ?? 0;
    const nuevasZonas = {
      ...estado.zonas,
      [jugada.lugar]: {
        ...estado.zonas[jugada.lugar],
        poderPropio: Math.max(0, estado.zonas[jugada.lugar].poderPropio - poderCarta),
      },
    };

    this.estadoRealSignal.set({
      ...estado,
      mano: nuevaMano,
      cartasMesa: nuevasCartasMesa,
      ticketsActuales: nuevoTicket,
      zonas: nuevasZonas,
    });

    this.anuncioSignal.set(`${jugada.carta.nombre} vuelve a tu mano.`);
  }

  /**
   * Determina si una carta en la mesa es provisional (jugada en la ronda actual
   * antes de confirmar con «Realizar»).
   */
  esCartaProvisional(carta: Carta | null | undefined): boolean {
    if (!carta) return false;
    if (!this.modoRealSignal()) {
      return this.estadoRonda() === 'jugando';
    }
    const estado = this.estadoRealSignal();
    if (!estado || estado.terminada || estado.listo || estado.fase !== 'jugando') {
      return false;
    }
    const cartaPartidaId = carta.cartaPartidaId ?? (typeof carta.id === 'number' ? carta.id : null);
    if (!cartaPartidaId) return false;
    if (this.cartasConfirmadasRonda.has(cartaPartidaId)) {
      return false;
    }
    return estado.cartasMesa.some(
      (c) =>
        c.lado === 'propio' &&
        (c.carta.cartaPartidaId === cartaPartidaId || c.carta.id === carta.id),
    );
  }

  /**
   * Retira una carta provisional de la mesa antes de presionar «Realizar»,
   * liberando el slot, devolviendo la carta a la mano y reembolsando sus tickets.
   */
  retirarCarta(carta: Carta): boolean {
    if (!this.modoRealSignal()) {
      return this.mock.retirarCarta(carta);
    }

    const estado = this.estadoRealSignal();
    if (!estado || estado.terminada || estado.listo || estado.fase !== 'jugando') {
      return false;
    }

    const cartaPartidaId = carta.cartaPartidaId ?? (typeof carta.id === 'number' ? carta.id : null);
    if (!cartaPartidaId) {
      return false;
    }

    if (this.cartasConfirmadasRonda.has(cartaPartidaId)) {
      return false;
    }

    // Evitar retiro duplicado si ya hay un retiro encolado para esta misma carta
    const retiroYaEncolado = this.colaJugadas.some(
      (j) =>
        j.tipo === 'retirar' &&
        ((cartaPartidaId != null && j.carta.cartaPartidaId === cartaPartidaId) ||
          j.carta.id === carta.id),
    );
    if (retiroYaEncolado) {
      return false;
    }

    // 1. Si estaba encolada para jugar detrás de otra (índice > 0), no llegó a salir a la red: revertir localmente
    let idxCola = -1;
    for (let i = this.colaJugadas.length - 1; i >= 0; i--) {
      const j = this.colaJugadas[i];
      if (
        j.tipo !== 'retirar' &&
        ((cartaPartidaId != null && j.carta.cartaPartidaId === cartaPartidaId) ||
          j.carta.id === carta.id)
      ) {
        idxCola = i;
        break;
      }
    }

    if (idxCola > 0) {
      const jugada = this.colaJugadas[idxCola];
      this.colaJugadas.splice(idxCola, 1);
      this.olvidarClavesDeCarta(cartaPartidaId, carta.id);
      this.revertirJugada(jugada);
      return true;
    }

    // 2. Si ya estaba en la mesa (o su POST /jugar está actualmente en vuelo en idxCola === 0)
    const idxMesa = estado.cartasMesa.findIndex(
      (c) =>
        c.lado === 'propio' &&
        (c.carta.cartaPartidaId === cartaPartidaId || c.carta.id === carta.id),
    );

    if (idxMesa === -1) {
      return false;
    }

    const cartaEnMesa = estado.cartasMesa[idxMesa];
    const costo = carta.atributoIzquierdo ?? 0;
    const nuevoTicket = Math.min(estado.ticketsMaximos, estado.ticketsActuales + costo);
    const nuevasCartasMesa = estado.cartasMesa.filter((_, i) => i !== idxMesa);

    const cartaRestaurada: Carta = {
      ...cartaEnMesa.carta,
      jugable: (cartaEnMesa.carta.atributoIzquierdo ?? 0) <= nuevoTicket,
    };

    const nuevaMano = [...estado.mano, cartaRestaurada].map((c) => ({
      ...c,
      jugable: (c.atributoIzquierdo ?? 0) <= nuevoTicket,
    }));

    // Recalcular poder provisional de la zona usando su lugar físico
    const lugar = cartaEnMesa.lugar;
    const nuevasZonas = { ...estado.zonas };
    if (lugar) {
      const zona = estado.zonas[lugar];
      const poderCarta = carta.poderBase ?? carta.atributoDerecho ?? 0;
      nuevasZonas[lugar] = {
        ...zona,
        poderPropio: Math.max(0, zona.poderPropio - poderCarta),
      };
    }

    const estadoOptimista: EstadoReal = {
      ...estado,
      mano: nuevaMano,
      cartasMesa: nuevasCartasMesa,
      ticketsActuales: nuevoTicket,
      zonas: nuevasZonas,
    };

    this.estadoRealSignal.set(estadoOptimista);
    this.anuncioSignal.set(`${carta.nombre} volvió a tu mano.`);

    // Olvidar claves previas para que la carta se pueda volver a jugar inmediatamente
    this.olvidarClavesDeCarta(cartaPartidaId, carta.id);
    if (cartaPartidaId != null) {
      this.ubicacionFijaCartas.delete(cartaPartidaId);
    }
    if (carta.cartaId != null) {
      this.ubicacionFijaCartas.delete(`cid-${carta.cartaId}`);
    }
    if (carta.id != null) {
      this.ubicacionFijaCartas.delete(`cid-${carta.id}`);
    }

    const ahora = Date.now();
    const clave = this.clavePara('retirar', `${estado.partidaId}:${estado.ronda}:${cartaPartidaId}`);
    const jugadaRetiro: JugadaEncolada = {
      id: `retiro-${ahora}-${this.generarId()}`,
      tipo: 'retirar',
      carta: cartaEnMesa.carta,
      lugar: lugar ?? 'izquierda',
      indice: cartaEnMesa.slot ?? 0,
      costo,
      zonaPartidaId: cartaEnMesa.zonaPartidaId ?? 0,
      partidaId: estado.partidaId,
      ronda: estado.ronda,
      claveIdempotencia: clave,
      timestamp: ahora,
    };

    this.secuenciaJugadas += 1;
    this.ultimaJugadaTimestamp = ahora;
    this.colaJugadas.push(jugadaRetiro);

    if (!this.jugandoEnCurso) {
      this.procesarSiguienteJugada();
    }

    return true;
  }

  private lugarDeZona(zonaPartidaId: number | null | undefined, estado: EstadoReal): NombreLugar | null {
    if (!zonaPartidaId) return null;
    if (estado.zonas.izquierda.zonaPartidaId === zonaPartidaId) return 'izquierda';
    if (estado.zonas.derecha.zonaPartidaId === zonaPartidaId) return 'derecha';
    return estado.mapaZonaLugar.get(zonaPartidaId) ?? null;
  }

  /**
   * Confirma el fin de turno.
   *
   * En modo mock solo cambia el estado (lo usa la galería). En modo real le
   * pide al servidor que cierre la ronda y después relee el estado completo.
   */
  marcarListo(): void {
    if (!this.modoRealSignal()) {
      this.mock.marcarListo();
      return;
    }

    // Si ya el servidor tiene al jugador como listo, no hacer nada
    const estado = this.estadoRealSignal();
    if (estado && estado.listo) {
      this.anuncioSignal.set('Tu turno ya fue confirmado.');
      return;
    }

    if (this.colaJugadas.length > 0 || this.jugandoEnCurso) {
      this.pendienteFinalizar = true;
      this.anuncioSignal.set('Esperando que se completen las jugadas antes de finalizar…');
      return;
    }

    this.cerrarRonda();
  }

  /** En partida real el cierre de ronda lo decide el servidor: no hace nada local. */
  marcarResolviendo(): void {
    if (!this.modoRealSignal()) {
      this.mock.marcarResolviendo();
    }
  }

  /** En partida real la ronda la reinicia el servidor: no hace nada local. */
  reiniciarRonda(): void {
    if (!this.modoRealSignal()) {
      this.mock.reiniciarRonda();
    }
  }

  /** La rotación de zonas la decide el servidor. */
  rotarZonas(): void {
    if (!this.modoRealSignal()) {
      this.mock.rotarZonas();
      return;
    }

    this.anuncioSignal.set('Las zonas las elige el servidor.');
  }

  /** Publica un texto en la región aria-live. */
  anunciar(mensaje: string): void {
    if (this.modoRealSignal()) {
      this.anuncioSignal.set(mensaje);
      return;
    }

    this.mock.anunciar(mensaje);
  }

  /** Rendirse: el servidor marca la derrota y devuelve el resultado. */
  rendirse(): void {
    if (!this.modoRealSignal()) {
      toast.info('Rendirse está disponible solo en una partida en curso.');
      return;
    }

    const estado = this.estadoRealSignal();

    if (!estado || estado.terminada || this.confirmandoSignal()) {
      return;
    }

    const clave = this.clavePara('rendirse', String(estado.partidaId));
    const epoca = this.epoca;

    this.confirmandoSignal.set(true);
    this.errorSignal.set(null);
    this.anuncioSignal.set('Cerrando la partida…');

    this.partidaApi
      .rendirse(estado.partidaId, clave)
      .pipe(
        tap((resRendicion) => {
          if (resRendicion && resRendicion.ganador) {
            this.resultadoFinalSignal.set(resRendicion);
          } else {
            this.resultadoFinalSignal.set({
              partidaId: estado.partidaId,
              ganador: 'rival',
              motivo: 'rendicion',
              puntosPropio: estado.puntosPropio,
              puntosRival: estado.puntosRival,
              fechaFin: new Date().toISOString(),
            });
          }
        }),
        switchMap(() => this.partidaApi.obtenerEstado(estado.partidaId)),
        tap((nuevoEstado) => {
          if (!this.esEpocaActual(epoca) || !this.esPartidaActual(estado.partidaId)) {
            return;
          }

          this.olvidarClave('rendirse');
          this.confirmandoSignal.set(false);
          this.borrarPartidaId();
          this.aplicarEstado(nuevoEstado);
          this.anuncioSignal.set('Te rendiste: la partida cuenta como derrota.');
        }),
        catchError((error: unknown) => {
          if (!this.esEpocaActual(epoca)) {
            return EMPTY;
          }

          this.confirmandoSignal.set(false);
          this.registrarError(error, true);

          return EMPTY;
        }),
      )
      .subscribe();
  }

  /** Abandonar: el servidor marca la desconexión/abandono y limpia el estado local para permitir una nueva partida. */
  abandonar(): void {
    this.abandonarPartida();
  }

  /** Arranca timers de reloj, heartbeat y polling. Es idempotente. */
  iniciarSincronizacion(): void {
    if (!this.modoRealSignal() || !this.estadoRealSignal() || this.terminada()) {
      return;
    }

    this.detenerSincronizacion();

    this.temporizador = setInterval(() => this.tickReloj(), 1000);
    this.latido = setInterval(() => this.enviarLatido(), MS_LATIDO);
    this.consulta = setInterval(() => this.consultarEstado(), MS_POLLING);

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.escuchaVisibilidad);
    }
  }

  /** Limpia timers y listeners. */
  detenerSincronizacion(): void {
    clearInterval(this.temporizador);
    clearInterval(this.latido);
    clearInterval(this.consulta);
    this.temporizador = undefined;
    this.latido = undefined;
    this.consulta = undefined;

    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.escuchaVisibilidad);
    }
  }

  /* ───────────────────────────── Internos ───────────────────────────── */

  /** Cierra la ronda actual (botón o vencimiento del tiempo). */
  private cerrarRonda(): void {
    const estado = this.estadoRealSignal();

    if (
      !estado ||
      estado.terminada ||
      estado.listo ||
      this.confirmandoSignal() ||
      this.colaJugadas.length > 0 ||
      this.jugandoEnCurso
    ) {
      if (this.colaJugadas.length > 0 || this.jugandoEnCurso) {
        this.pendienteFinalizar = true;
      }
      return;
    }

    const clave = this.clavePara('finalizar', `${estado.partidaId}:${estado.ronda}`);
    const epoca = this.epoca;
    const partidaId = estado.partidaId;
    const rondaActual = estado.ronda;

    // Al confirmar el cierre de la ronda, todas las cartas propias que estaban en la mesa pasan a ser confirmadas
    estado.cartasMesa.forEach((c) => {
      if (c.lado === 'propio' && c.carta.cartaPartidaId != null) {
        this.cartasConfirmadasRonda.add(c.carta.cartaPartidaId);
      }
    });

    this.confirmandoSignal.set(true);
    this.errorSignal.set(null);
    this.anuncioSignal.set('Cerrando la ronda…');

    this.partidaApi
      .finalizar(partidaId, rondaActual, clave)
      .pipe(
        tap((respuesta) => {
          if (typeof ngDevMode !== 'undefined' && ngDevMode) {
            try {
              console.info(
                '[PartidaRevelado] POST finalizar respuesta cruda:',
                JSON.stringify(respuesta),
              );
              console.info('[PartidaDiag] POST /Partidas/%d/finalizar respuesta cruda', partidaId, {
                ronda: rondaActual,
                respuesta: JSON.parse(JSON.stringify(respuesta)),
              });
            } catch {
              console.info('[PartidaRevelado] POST finalizar respuesta cruda (sin json):', respuesta);
            }
          }
        }),
        switchMap((respuesta) => {
          if (!this.esEpocaActual(epoca) || !this.esPartidaActual(partidaId)) {
            return EMPTY;
          }

          // Si la respuesta ya es el estado completo (202), aplicarlo directamente
          const esEstadoCompleto = (valor: unknown): valor is EstadoPartidaApi => {
            if (!valor || typeof valor !== 'object') {
              return false;
            }

            const candidato = valor as Partial<EstadoPartidaApi>;
            return typeof candidato.partidaId === 'number' && Array.isArray(candidato.zonas);
          };

          if (esEstadoCompleto(respuesta)) {
            if (typeof ngDevMode !== 'undefined' && ngDevMode) {
              try {
                console.info(
                  '[PartidaRevelado] POST finalizar devolvió estado completo:',
                  JSON.stringify(respuesta),
                );
                console.info('[PartidaDiag] POST /Partidas/%d/finalizar devolvió EstadoPartidaApi completo', partidaId, {
                  ronda: (respuesta as EstadoPartidaApi).ronda,
                  cartasEnMesa: (respuesta as EstadoPartidaApi).cartasEnMesa,
                  zonas: (respuesta as EstadoPartidaApi).zonas?.map((z) => ({ zonaPartidaId: z.zonaPartidaId, lugar: z.lugar, puntajePropio: z.puntajePropio, puntajeRival: z.puntajeRival })),
                  puntosPropio: (respuesta as EstadoPartidaApi).jugadorPropio?.puntosTotales,
                  puntosRival: (respuesta as EstadoPartidaApi).rival?.puntosTotales,
                });
              } catch {
                // ignorar
              }
            }
            return of({ tipo: 'estado' as const, estado: respuesta });
          }

          // 200 con ResultadoRondaApi: obtener estado completo para sincronizar
          return this.partidaApi.obtenerEstado(partidaId).pipe(
            tap((estadoCompleto) => {
              if (typeof ngDevMode !== 'undefined' && ngDevMode) {
                try {
                  console.info(
                    '[PartidaRevelado] GET posterior respuesta cruda:',
                    JSON.stringify(estadoCompleto),
                  );
                  console.info('[PartidaDiag] GET /Partidas/%d (tras finalizar) respuesta cruda', partidaId, {
                    ronda: estadoCompleto.ronda,
                    cartasEnMesa: estadoCompleto.cartasEnMesa,
                    zonas: estadoCompleto.zonas?.map((z) => ({ zonaPartidaId: z.zonaPartidaId, lugar: z.lugar, puntajePropio: z.puntajePropio, puntajeRival: z.puntajeRival })),
                    puntosPropio: estadoCompleto.jugadorPropio?.puntosTotales,
                    puntosRival: estadoCompleto.rival?.puntosTotales,
                  });
                } catch {
                  // ignorar
                }
              }
            }),
            map((estadoCompleto) => ({ tipo: 'estado' as const, estado: estadoCompleto })),
          );
        }),
        tap((resultado) => {
          if (!this.esEpocaActual(epoca) || !this.esPartidaActual(partidaId)) {
            return;
          }

          this.olvidarClave('finalizar');
          this.confirmandoSignal.set(false);

          // Blindado: no aplicar estado con ronda menor
          if (resultado.estado.ronda < rondaActual) {
            console.warn('[PartidaServicio] Se descartó respuesta con ronda menor al cerrar ronda', {
              recibido: resultado.estado.ronda,
              esperadoMinimo: rondaActual,
            });
            return;
          }

          this.aplicarEstado(resultado.estado);
          this.rondaCerradaSignal.set(resultado.estado.ronda === rondaActual);

          this.anuncioSignal.set(
            this.esFinal(resultado.estado)
              ? 'Partida terminada.'
              : `Ronda ${resultado.estado.ronda} en curso.`,
          );
        }),
        catchError((error: unknown) => {
          if (!this.esEpocaActual(epoca)) {
            return EMPTY;
          }

          this.confirmandoSignal.set(false);
          this.registrarError(error, true);

          return EMPTY;
        }),
      )
      .subscribe();
  }

  /** Aplica el estado del servidor y adapta todo lo que consume el tablero. */
  private aplicarEstado(estado: EstadoPartidaApi): void {
    if (!this.modoRealSignal()) {
      return;
    }

    const estadoPrevio = this.estadoRealSignal();
    const anterior = estadoPrevio && estadoPrevio.partidaId === estado.partidaId ? estadoPrevio : null;

    // Blindado contra respuestas antiguas de la misma partida
    if (anterior && estado.ronda < anterior.ronda) {
      console.warn('[PartidaServicio] Se descartó respuesta con ronda menor', {
        recibido: estado.ronda,
        actual: anterior.ronda,
      });
      return;
    }

    if (typeof ngDevMode !== 'undefined' && ngDevMode) {
      try {
        console.info('[PartidaDiag] aplicarEstado: cartasEnMesa, zonas[] y puntos', {
          partidaId: estado.partidaId,
          ronda: estado.ronda,
          cartasEnMesa: estado.cartasEnMesa,
          zonas: estado.zonas?.map((z) => ({ zonaPartidaId: z.zonaPartidaId, lugar: z.lugar, puntajePropio: z.puntajePropio, puntajeRival: z.puntajeRival })),
          puntosPropio: estado.jugadorPropio?.puntosTotales,
          puntosRival: estado.rival?.puntosTotales,
        });
      } catch {
        // ignorar
      }
    }

    const cambioDeRonda = !anterior || anterior.ronda !== estado.ronda;
    const terminada = this.esFinal(estado);
    const zonas = this.construirZonas(estado);
    const resultado = this.armarResultado(estado.ultimoResultado, estado);

    if (cambioDeRonda) {
      this.rondaCerradaSignal.set(false);
      this.cartasConfirmadasRonda.clear();
      estado.cartasEnMesa.forEach((c) => {
        if (c.lado === 'propio' && c.cartaPartidaId != null) {
          this.cartasConfirmadasRonda.add(c.cartaPartidaId);
        }
      });
      estado.zonas?.forEach((z) => {
        z.cartas?.forEach((c) => {
          if (c.lado === 'propio' && c.cartaPartidaId != null) {
            this.cartasConfirmadasRonda.add(c.cartaPartidaId);
          }
        });
      });
      anterior?.cartasMesa.forEach((c) => {
        if (c.lado === 'propio' && c.carta.cartaPartidaId != null) {
          this.cartasConfirmadasRonda.add(c.carta.cartaPartidaId);
        }
      });
    }

    this.resultadoSignal.set(resultado);
    if (resultado && resultado.numero > 0) {
      this.historialRondasSignal.update((historial) => {
        if (historial.some((r) => r.numero === resultado.numero)) {
          return historial.map((r) => (r.numero === resultado.numero ? resultado : r));
        }
        return [...historial, resultado];
      });
    }

    // Construir el mapa de zonas ANTES de fijar el estado para que
    // `construirLugar` pueda ubicar cartas de zonas que ya rotaron.
    const mapaZonaLugar = this.mapaZonaALugar(estado);

    // Acumular el mapa anterior (zonas de rondas previas) para no perder
    // la ubicación de cartas jugadas antes de la última rotación.
    const mapaAnterior = this.estadoRealSignal()?.mapaZonaLugar;
    if (mapaAnterior) {
      mapaAnterior.forEach((lugar, id) => {
        if (!mapaZonaLugar.has(id)) {
          mapaZonaLugar.set(id, lugar);
        }
      });
    }

    // Agregar mapeo desde cartas en mesa para zonas no presentes
    estado.cartasEnMesa.forEach((item) => {
      if (item.zonaPartidaId != null && !mapaZonaLugar.has(item.zonaPartidaId)) {
        // Intentar inferir lugar por zonas activas
        const zonaIzq = zonas.izquierda;
        const zonaDer = zonas.derecha;
        if (zonaIzq.zonaPartidaId === item.zonaPartidaId) {
          mapaZonaLugar.set(item.zonaPartidaId, 'izquierda');
        } else if (zonaDer.zonaPartidaId === item.zonaPartidaId) {
          mapaZonaLugar.set(item.zonaPartidaId, 'derecha');
        }
      }
    });

    // Fusión de fuentes: cartasEnMesa + cartasReveladas (y zonas[].cartas si aplica como respaldo)
    const cartasEnMesaProcesadas = this.fusionarCartasMesa(estado);

    // Agregar mapeo para cualquier zona de cartas procesadas
    cartasEnMesaProcesadas.forEach((item) => {
      if (item.zonaPartidaId != null && !mapaZonaLugar.has(item.zonaPartidaId)) {
        const zonaIzq = zonas.izquierda;
        const zonaDer = zonas.derecha;
        if (zonaIzq.zonaPartidaId === item.zonaPartidaId) {
          mapaZonaLugar.set(item.zonaPartidaId, 'izquierda');
        } else if (zonaDer.zonaPartidaId === item.zonaPartidaId) {
          mapaZonaLugar.set(item.zonaPartidaId, 'derecha');
        }
      }
    });

    this.aplicarDeltas(resultado, zonas, anterior, mapaZonaLugar);

    // Mapear cartas en mesa asignando lugar físico y slot estables (omitiendo zonas desconocidas)
    const cartasMesaAdaptadas: CartaMesaVista[] = [];
    for (const item of cartasEnMesaProcesadas) {
      const { lugar, slot } = this.deducirLugarCarta(item, anterior, zonas, mapaZonaLugar);
      if (lugar !== null) {
        cartasMesaAdaptadas.push(this.cartaMesaDesdeApi(item, lugar, slot, anterior));
      }

    }

    // Retención transitoria de cartas de rondas previas ante omisión del backend al rotar zonas (Hipótesis A)
    if (anterior && !terminada) {
      for (const cartaPrevia of anterior.cartasMesa) {
        const sigueEnServidor = cartasMesaAdaptadas.some(
          (c) =>
            (cartaPrevia.carta.cartaPartidaId != null &&
              c.carta.cartaPartidaId === cartaPrevia.carta.cartaPartidaId) ||
            (cartaPrevia.carta.cartaId != null &&
              c.carta.cartaId === cartaPrevia.carta.cartaId),
        );
        const volvioAMano = estado.manoPropia.some(
          (m) =>
            (cartaPrevia.carta.cartaPartidaId != null &&
              m.cartaPartidaId === cartaPrevia.carta.cartaPartidaId) ||
            (cartaPrevia.carta.cartaId != null &&
              m.carta.cartaId === cartaPrevia.carta.cartaId),
        );
        if (!sigueEnServidor && !volvioAMano) {
          console.warn(
            '[PartidaServicio] Carta retenida en mesa (el servidor omitió enviarla tras rotar su zona):',
            {
              cartaId: cartaPrevia.carta.cartaId,
              cartaPartidaId: cartaPrevia.carta.cartaPartidaId,
              lugar: cartaPrevia.lugar,
              slot: cartaPrevia.slot,
            },
          );
          cartasMesaAdaptadas.push(cartaPrevia);
        }
      }
    }

    // Diagnósticos de desarrollo: rotación de zonas y estabilidad de cartas
    if (typeof ngDevMode !== 'undefined' && ngDevMode) {
      try {
        if (anterior && cambioDeRonda) {
          const comparacion = anterior.cartasMesa.map((cPrev) => {
            const cNueva = cartasMesaAdaptadas.find(
              (c) =>
                (cPrev.carta.cartaPartidaId != null &&
                  c.carta.cartaPartidaId === cPrev.carta.cartaPartidaId) ||
                (cPrev.carta.cartaId != null && c.carta.cartaId === cPrev.carta.cartaId),
            );
            return {
              carta: cPrev.carta.nombre,
              cartaPartidaId: cPrev.carta.cartaPartidaId,
              antes: { lugar: cPrev.lugar, slot: cPrev.slot },
              despues: cNueva ? { lugar: cNueva.lugar, slot: cNueva.slot } : 'desaparecida',
              estable:
                cNueva != null && cNueva.lugar === cPrev.lugar && cNueva.slot === cPrev.slot,
            };
          });
          console.info('[PartidaRotacionDiagnostico] Ubicación de cartas tras rotación:', {
            rondaAnterior: anterior.ronda,
            rondaNueva: estado.ronda,
            cartas: comparacion,
          });
        }
      } catch (e) {
        console.info('[PartidaRotacionDiagnostico] Error al emitir diagnóstico:', e);
      }
    }

    if (
      anterior &&
      cartasEnMesaProcesadas.length === 0 &&
      anterior.cartasMesa.length > 0 &&
      !terminada
    ) {
      console.warn('[PartidaServicio] cartasEnMesa vacío recibido desde el servidor', {
        partidaId: estado.partidaId,
        ronda: estado.ronda,
        endpoint: 'GET/POST Partidas',
        campos: ['cartasEnMesa'],
        cartasAnteriores: anterior.cartasMesa.length,
      });
    }

    // Detectar cartas rivales recién reveladas comparando con anterior
    const idsVisiblesPrevios = new Set(
      anterior?.cartasMesa
        .filter((c) => c.lado === 'rival' && !c.carta.oculta)
        .map((c) => c.carta.cartaPartidaId)
        .filter((id): id is number => typeof id === 'number') ?? [],
    );

    const cartasRivalesRecienReveladas = cartasEnMesaProcesadas.filter(
      (c) =>
        c.lado === 'rival' &&
        !c.oculta &&
        c.carta != null &&
        c.cartaPartidaId != null &&
        !idsVisiblesPrevios.has(c.cartaPartidaId),
    );

    // Reloj continuo y sin saltos (sin números fijos ni inventar totales):
    const totalServidor =
      estado.segundosTotales ??
      estado.duracionRonda ??
      estado.tiempoTotalRonda;

    let segundosTotales: number | undefined = anterior?.segundosTotales;
    if (totalServidor != null && totalServidor > 0) {
      segundosTotales = totalServidor;
    } else if (cambioDeRonda || !anterior) {
      segundosTotales = undefined;
      console.warn('[PartidaServicio] El servidor no informó el total de la ronda.');
    }

    let finDeRondaMs: number | null = null;
    let desfaseServidorMs = anterior?.desfaseServidorMs ?? 0;

    if (estado.finDeRonda) {
      const parsedFin = new Date(estado.finDeRonda).getTime();
      if (!isNaN(parsedFin) && parsedFin > 0) {
        finDeRondaMs = parsedFin;
        if (estado.segundosRestantes > 0) {
          const momentoServidorAprox = finDeRondaMs - estado.segundosRestantes * 1000;
          desfaseServidorMs = Date.now() - momentoServidorAprox;
        }
      }
    }

    if (!finDeRondaMs) {
      if (cambioDeRonda || !anterior?.finDeRondaMs) {
        finDeRondaMs = Date.now() + (estado.segundosRestantes * 1000);
        desfaseServidorMs = 0;
      } else {
        finDeRondaMs = anterior.finDeRondaMs;
      }
    }

    let segundosMostrados = estado.segundosRestantes;
    if (!cambioDeRonda && anterior && finDeRondaMs) {
      const ahoraServidor = Date.now() - desfaseServidorMs;
      const calculados = Math.max(0, Math.ceil((finDeRondaMs - ahoraServidor) / 1000));
      if (Math.abs(calculados - estado.segundosRestantes) <= 3) {
        segundosMostrados = calculados;
      }
    }

    this.estadoRealSignal.set({
      partidaId: estado.partidaId,
      estado: estado.estado,
      fase: normalizar(estado.fase),
      ronda: estado.ronda,
      rondasTotales: estado.rondasTotales,
      puntosMaximos: estado.puntosMaximos,
      segundosIniciales: estado.segundosRestantes,
      momentoReferencia: Date.now(),
      segundosTotales,
      finDeRondaMs,
      desfaseServidorMs,
      mapaZonaLugar,
      // Adaptador retrocompatible de contrato con el backend:
      // quitar el viejo (cuponActual/cuponMaximo) cuando el back lo publique
      ticketsActuales:
        (estado.jugadorPropio as { ticketsActuales?: number }).ticketsActuales ??
        estado.jugadorPropio.cuponActual ??
        0,
      ticketsMaximos:
        (estado.jugadorPropio as { ticketsMaximos?: number }).ticketsMaximos ??
        estado.jugadorPropio.cuponMaximo ??
        1,
      puntosPropio: estado.jugadorPropio.puntosTotales,
      puntosRival: estado.rival.puntosTotales,
      listo: estado.jugadorPropio.listo,
      rivalListo: estado.rival.listo,
      esBotRival: estado.rival.esBot,
      esMiTurno: estado.esMiTurno ?? true,
      nombrePropio: estado.jugadorPropio.nombre,
      avatarPropio: estado.jugadorPropio.avatarUrl,
      nombreRival: estado.rival.nombre,
      avatarRival: estado.rival.avatarUrl,
      cartasManoRival: estado.rival.cartasEnMano,
      mano: estado.manoPropia.map((item) =>
        this.cartaDesdeApi(item.carta, {
          cartaPartidaId: item.cartaPartidaId,
          jugable: item.jugable,
          poderBase: item.carta.poder,
        }),
      ),
      cartasMesa: cartasMesaAdaptadas,
      zonas,
      terminada,
      resultadoRonda: estado.ultimoResultado?.ronda ?? null,
    });

    this.segundosSignal.set(segundosMostrados);
    this.errorSignal.set(null);

    if (typeof ngDevMode !== 'undefined' && ngDevMode) {
      console.info('[PartidaRelojDiagnostico] Tiempo servidor vs mostrado:', {
        recibidoSegundos: estado.segundosRestantes,
        finDeRonda: estado.finDeRonda,
        segundosMostrados,
        segundosTotales,
        desfaseServidorMs,
      });
    }

    if (estado.ultimoResultado?.fin) {
      this.resultadoFinalSignal.set(estado.ultimoResultado.fin);
    } else if (terminada) {
      this.consultarResultadoFinal(estado.partidaId);
    }

    if (cartasRivalesRecienReveladas.length > 0) {
      const nombresZonas = new Map<number, string>();
      estado.zonas.forEach((z) => nombresZonas.set(z.zonaPartidaId, z.nombre));
      estado.ultimoResultado?.zonasNuevas?.forEach((z) => nombresZonas.set(z.zonaPartidaId, z.nombre));

      const anuncios = cartasRivalesRecienReveladas.map((c) => {
        const poder = c.poderActual ?? c.carta!.poder;
        const nombreZona =
          (c.zonaPartidaId != null ? nombresZonas.get(c.zonaPartidaId) : null) ?? 'Zona';
        return `El bot jugó ${c.carta!.nombre} con poder ${poder} en ${nombreZona}.`;
      });

      this.anuncioSignal.set(anuncios.join(' '));
    } else if (terminada) {
      this.detenerSincronizacion();
      this.borrarPartidaId();
      this.anuncioSignal.set('Partida terminada.');
    } else if (cambioDeRonda && anterior) {
      this.anuncioSignal.set(`Ronda ${estado.ronda} en curso.`);
    }
  }

  /** Consulta el resultado final definitivo al backend si no vino en el último resultado. */
  private consultarResultadoFinal(partidaId: number): void {
    if (this.resultadoFinalSignal()) {
      return;
    }

    this.partidaApi
      .obtenerResultado(partidaId)
      .pipe(
        tap((res) => {
          if (res) {
            this.resultadoFinalSignal.set(res);
          }
        }),
        catchError(() => {
          const actual = this.estadoRealSignal();
          if (actual && !this.resultadoFinalSignal()) {
            this.resultadoFinalSignal.set({
              partidaId,
              ganador: null,
              motivo: null,
              puntosPropio: actual.puntosPropio,
              puntosRival: actual.puntosRival,
              fechaFin: null,
            });
          }
          return of(null);
        }),
      )
      .subscribe();
  }

  private deltaPuntos(lado: LadoPartida): number | null {
    if (!this.modoRealSignal()) {
      return null;
    }

    const resultado = this.resultadoSignal();

    if (!resultado) {
      return null;
    }

    return resultado.zonas.reduce(
      (total, zona) =>
        total + (lado === 'propio' ? zona.puntosGanadosPropio : zona.puntosGanadosRival),
      0,
    );
  }

  private aplicarDeltas(
    resultado: ResultadoRonda | null,
    zonas: PorLugar<ZonaTablero>,
    anterior: EstadoReal | null,
    mapaZonaLugar?: ReadonlyMap<number, NombreLugar>,
  ): void {
    if (!resultado || anterior?.resultadoRonda === resultado.numero) {
      if (!resultado) {
        this.deltasSignal.set(DELTAS_VACIOS);
      }

      return;
    }

    const deltas: PorLugar<DeltaLugar> = {
      izquierda: { propio: 0, rival: 0 },
      derecha: { propio: 0, rival: 0 },
    };

    for (const zona of resultado.zonas) {
      let lugar = mapaZonaLugar?.get(zona.zonaPartidaId);
      if (!lugar) {
        lugar = (['izquierda', 'derecha'] as const).find(
          (nombre) => zonas[nombre].zonaPartidaId === zona.zonaPartidaId,
        );
      }

      if (lugar) {
        deltas[lugar] = {
          propio: zona.puntosGanadosPropio,
          rival: zona.puntosGanadosRival,
        };
      }
    }

    this.deltasSignal.set(deltas);
  }

  /**
   * Construye un mapa de `zonaPartidaId → NombreLugar` usando el campo `lugar`
   * que manda el servidor en cada `ZonaPartidaApi`. Se incluye el estado actual
   * y, si existe, las `zonasNuevas` del último resultado (que ya rotaron).
   *
   * El objeto devuelto permite ubicar cualquier carta en su lugar físico
   * independientemente de las rotaciones de zona.
   */
  private mapaZonaALugar(estado: EstadoPartidaApi): Map<number, NombreLugar> {
    const mapa = new Map<number, NombreLugar>();

    const clasificarLista = (zonasApi: readonly ZonaPartidaApi[]): void => {
      if (!zonasApi || zonasApi.length === 0) return;

      let zonaIzqApi = zonasApi.find((z) => normalizar(z.lugar).includes('izq'));
      let zonaDerApi = zonasApi.find((z) => normalizar(z.lugar).includes('der'));

      if (!zonaIzqApi && !zonaDerApi) {
        zonaIzqApi = zonasApi[0];
        zonaDerApi = zonasApi[1];
      } else if (!zonaIzqApi && zonaDerApi) {
        zonaIzqApi = zonasApi.find((z) => z.zonaPartidaId !== zonaDerApi!.zonaPartidaId) ?? zonasApi[0];
      } else if (zonaIzqApi && !zonaDerApi) {
        zonaDerApi = zonasApi.find((z) => z.zonaPartidaId !== zonaIzqApi!.zonaPartidaId) ?? zonasApi[1];
      }

      if (zonaIzqApi && zonaDerApi && zonaIzqApi.zonaPartidaId === zonaDerApi.zonaPartidaId && zonasApi.length > 1) {
        const otra = zonasApi.find((z) => z.zonaPartidaId !== zonaIzqApi!.zonaPartidaId);
        if (otra) {
          zonaDerApi = otra;
        }
      }

      if (zonaIzqApi) {
        mapa.set(zonaIzqApi.zonaPartidaId, 'izquierda');
        zonaIzqApi.cartas?.forEach((c) => {
          if (c.zonaPartidaId != null && !mapa.has(c.zonaPartidaId)) {
            mapa.set(c.zonaPartidaId, 'izquierda');
          }
        });
      }

      if (zonaDerApi && zonaDerApi.zonaPartidaId !== zonaIzqApi?.zonaPartidaId) {
        mapa.set(zonaDerApi.zonaPartidaId, 'derecha');
        zonaDerApi.cartas?.forEach((c) => {
          if (c.zonaPartidaId != null && !mapa.has(c.zonaPartidaId)) {
            mapa.set(c.zonaPartidaId, 'derecha');
          }
        });
      }
    };

    clasificarLista(estado.zonas);
    if (estado.ultimoResultado?.zonasNuevas) {
      clasificarLista(estado.ultimoResultado.zonasNuevas);
    }

    return mapa;
  }

  private construirZonas(estado: EstadoPartidaApi): PorLugar<ZonaTablero> {
    const zonasApi = estado.zonas ?? [];
    let zonaIzqApi = zonasApi.find((z) => normalizar(z.lugar).includes('izq'));
    let zonaDerApi = zonasApi.find((z) => normalizar(z.lugar).includes('der'));

    if (!zonaIzqApi && !zonaDerApi) {
      zonaIzqApi = zonasApi[0];
      zonaDerApi = zonasApi[1];
    } else if (!zonaIzqApi && zonaDerApi) {
      zonaIzqApi = zonasApi.find((z) => z.zonaPartidaId !== zonaDerApi!.zonaPartidaId) ?? zonasApi[0];
    } else if (zonaIzqApi && !zonaDerApi) {
      zonaDerApi = zonasApi.find((z) => z.zonaPartidaId !== zonaIzqApi!.zonaPartidaId) ?? zonasApi[1];
    }

    if (zonaIzqApi && zonaDerApi && zonaIzqApi.zonaPartidaId === zonaDerApi.zonaPartidaId && zonasApi.length > 1) {
      const otra = zonasApi.find((z) => z.zonaPartidaId !== zonaIzqApi!.zonaPartidaId);
      if (otra) {
        zonaDerApi = otra;
      }
    }

    return {
      izquierda: zonaIzqApi ? this.construirZona(zonaIzqApi, 'izquierda') : zonaVacia('izquierda'),
      derecha: zonaDerApi ? this.construirZona(zonaDerApi, 'derecha') : zonaVacia('derecha'),
    };
  }

  /**
   * Extrae los efectos de categoría que la zona aplica (sube/baja de poder).
   *
   * Consume primero los modificadores estructurados si el contrato los provee.
   * Si no, traduce el texto de `zona.efecto` (ej. "Comida +2 · Ropa -2" o "Gastronomía +1")
   * usando `categoriaCartaDesdeNombre`.
   */
  private extraerEfectosCategoria(zona: ZonaPartidaApi): readonly EfectoCategoriaCarta[] {
    const efectos: EfectoCategoriaCarta[] = [];

    if (zona.modificadores && zona.modificadores.length > 0) {
      for (const mod of zona.modificadores) {
        const catNombre = mod.categoria;
        const valor = mod.bonus ?? mod.valor ?? 0;
        if (catNombre && valor !== 0) {
          efectos.push({
            tipo: valor > 0 ? 'sube' : 'baja',
            categoria: categoriaCartaDesdeNombre(catNombre),
            valor,
          });
        }
      }
      if (efectos.length > 0) {
        return efectos;
      }
    }

    const texto = zona.efecto || '';
    if (texto) {
      const regex = /([a-záéíóúñ]+)\s*([+\-−]\d+)/gi;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(texto)) !== null) {
        const nombreCat = match[1];
        const valorStr = match[2].replace('−', '-');
        const valor = parseInt(valorStr, 10);
        const cat = categoriaCartaDesdeNombre(nombreCat);
        if (!isNaN(valor) && valor !== 0) {
          efectos.push({
            tipo: valor > 0 ? 'sube' : 'baja',
            categoria: cat,
            valor,
          });
        }
      }
    }

    return efectos;
  }

  private construirZona(zona: ZonaPartidaApi, lugar: NombreLugar = 'izquierda'): ZonaTablero {
    const respaldo = lugar === 'derecha' ? IMAGEN_ZONA_RESPALDO_DER : IMAGEN_ZONA_RESPALDO_IZQ;
    let imagenNormalizada = normalizarUrlImagen(zona.imagenUrl);
    const nombreClave = normalizar(zona.nombre);

    if (imagenNormalizada && URLS_404_CLOUDINARY.has(imagenNormalizada)) {
      const fotoActiva = FOTOS_ZONAS_ACTIVAS[nombreClave];
      if (fotoActiva) {
        imagenNormalizada = fotoActiva;
      }
    }

    return {
      id: zona.zonaPartidaId,
      zonaPartidaId: zona.zonaPartidaId,
      nombre: zona.nombre,
      imagenUrl: imagenNormalizada || respaldo,
      efecto: {
        categoria: CATEGORIA_POR_DEFECTO,
        bonus: 0,
        texto: zona.efecto ?? undefined,
      },
      poderPropio: zona.puntajePropio,
      poderRival: zona.puntajeRival,
      bonusPorCategoria: {},
      ganador: zona.ganador,
      efectosCategoria: this.extraerEfectosCategoria(zona),
    };
  }


  /**
   * Construye los slots de un lugar físico (izquierda/derecha).
   *
   * Las cartas pertenecen al LUGAR físico y a su slot: cuando la zona rota,
   * las cartas permanecen inmutables en su lugar y slot. Solo cambia la zona.
   */
  private construirLugar(
    estado: EstadoReal,
    lugar: NombreLugar,
  ): LugarPartida {
    const zona = estado.zonas[lugar];
    const propio = this.slotsVacios();
    const rival = this.slotsVacios();

    for (const item of estado.cartasMesa) {
      if (item.lugar !== lugar) {
        continue;
      }

      const slots = item.lado === 'propio' ? propio : rival;
      let slot = item.slot;

      if (
        slot === null ||
        slot === undefined ||
        slot < 0 ||
        slot >= SLOTS_POR_LADO ||
        slots[slot] !== null
      ) {
        const slotLibre = slots.findIndex((actual) => actual === null);
        console.warn(
          '[PartidaServicio] Carta con índice null u ocupado, asignando primer slot libre:',
          {
            cartaId: item.carta.cartaId,
            cartaPartidaId: item.carta.cartaPartidaId,
            indiceOriginal: item.slot,
            slotAsignado: slotLibre,
            lado: item.lado,
            lugar,
          },
        );
        slot = slotLibre;
      }

      if (slot >= 0 && slot < SLOTS_POR_LADO) {
        slots[slot] = item.carta;
      } else if (typeof ngDevMode !== 'undefined' && ngDevMode) {
        console.warn(
          '[PartidaServicio] No hay slot libre disponible para ubicar la carta:',
          {
            cartaId: item.carta.cartaId,
            cartaPartidaId: item.carta.cartaPartidaId,
            lado: item.lado,
            lugar,
          },
        );
      }
    }

    return { zona, propio, rival };
  }

  private slotsVacios(): (Carta | null)[] {
    return Array.from({ length: SLOTS_POR_LADO }, () => null);
  }

  /**
   * Fusiona las cartas de la mesa con las cartas reveladas del rival.
   *
   * Reglas:
   * 1. Filtra cartasReveladas con lado === 'rival', oculta === false y carta != null.
   * 2. Indexa por cartaPartidaId.
   * 3. Reemplaza la entrada existente en cartasEnMesa si estaba oculta.
   * 4. Agrega la revelada si no existía en cartasEnMesa.
   * 5. Evita duplicados por cartaPartidaId.
   * 6. No modifica cartas propias.
   * 7. Respaldo: zonas[].cartas se usa ÚNICAMENTE si las cartas del bot no aparecen
   *    en cartasEnMesa ni en cartasReveladas.
   */
  private fusionarCartasMesa(estado: EstadoPartidaApi): readonly CartaEnMesaApi[] {
    const cartasReveladas = estado.ultimoResultado?.cartasReveladas ?? [];
    const reveladasRivales = cartasReveladas.filter(
      (c) => c.lado === 'rival' && !c.oculta && c.carta != null,
    );

    const tieneRivalesEnMesa = estado.cartasEnMesa.some((c) => c.lado === 'rival');
    const tieneRivalesEnReveladas = reveladasRivales.length > 0;

    // Respaldo exclusivo de zonas[].cartas si no hay cartas del bot en cartasEnMesa ni en cartasReveladas
    const rivalesRespaldo: CartaEnMesaApi[] = [];
    if (!tieneRivalesEnMesa && !tieneRivalesEnReveladas) {
      estado.zonas.forEach((z) => {
        (z.cartas ?? []).forEach((c) => {
          if (c.lado === 'rival') {
            rivalesRespaldo.push({
              ...c,
              zonaPartidaId: c.zonaPartidaId ?? z.zonaPartidaId,
            });
          }
        });
      });
    }

    const reveladasPorId = new Map<number, CartaEnMesaApi>();
    reveladasRivales.forEach((c) => {
      if (c.cartaPartidaId != null) {
        reveladasPorId.set(c.cartaPartidaId, c);
      }
    });

    const resultado: CartaEnMesaApi[] = [];
    const idsProcesados = new Set<number>();

    // 1. Recorrer cartasEnMesa existentes
    for (const carta of estado.cartasEnMesa) {
      if (carta.lado === 'propio') {
        resultado.push(carta);
        if (carta.cartaPartidaId != null) {
          idsProcesados.add(carta.cartaPartidaId);
        }
        continue;
      }

      // Carta rival
      if (carta.cartaPartidaId != null && reveladasPorId.has(carta.cartaPartidaId)) {
        const revelada = reveladasPorId.get(carta.cartaPartidaId)!;
        const cartaBase = revelada.carta ?? carta.carta;
        resultado.push({
          ...carta,
          ...revelada,
          oculta: false,
          carta: cartaBase
            ? {
                ...cartaBase,
                imagenUrl: revelada.carta?.imagenUrl || carta.carta?.imagenUrl || null,
              }
            : null,
        });
        idsProcesados.add(carta.cartaPartidaId);
        reveladasPorId.delete(carta.cartaPartidaId);
      } else {

        resultado.push(carta);
        if (carta.cartaPartidaId != null) {
          idsProcesados.add(carta.cartaPartidaId);
        }
      }
    }

    // 2. Agregar reveladas que no existían en cartasEnMesa
    for (const revelada of reveladasRivales) {
      if (revelada.cartaPartidaId != null && !idsProcesados.has(revelada.cartaPartidaId)) {
        resultado.push(revelada);
        idsProcesados.add(revelada.cartaPartidaId);
      }
    }

    // 3. Respaldo: agregar cartas rivales de zonas[].cartas si aplica
    for (const respaldo of rivalesRespaldo) {
      if (respaldo.cartaPartidaId == null || !idsProcesados.has(respaldo.cartaPartidaId)) {
        resultado.push(respaldo);
        if (respaldo.cartaPartidaId != null) {
          idsProcesados.add(respaldo.cartaPartidaId);
        }
      }
    }

    return resultado;
  }

  /**
   * Determina el lugar físico ('izquierda' | 'derecha') y slot de una carta en mesa.
   * Las cartas pertenecen al lugar físico y no a la zona: cuando las zonas rotan,
   * conservan inmutablemente su lugar y slot anteriores.
   */
  private deducirLugarCarta(
    item: CartaEnMesaApi,
    anterior: EstadoReal | null,
    zonas: PorLugar<ZonaTablero>,
    mapaZonaLugar: ReadonlyMap<number, NombreLugar>,
  ): { lugar: NombreLugar | null; slot: number | null } {
    if (item.zonaPartidaId == null || item.zonaPartidaId <= 0) {
      console.warn('[PartidaServicio] Carta con zonaPartidaId null:', {
        cartaId: item.carta?.cartaId,
        cartaPartidaId: item.cartaPartidaId,
        zonaPartidaId: item.zonaPartidaId,
        lado: item.lado,
      });
      return { lugar: null, slot: null };
    }

    const lugarExplicit = (item as unknown as { lugar?: string }).lugar;
    if (lugarExplicit) {
      const normal = normalizar(lugarExplicit);
      const lugar = normal.includes('der') ? 'derecha' : 'izquierda';
      const slot = item.indice ?? null;
      if (slot !== null) {
        if (item.cartaPartidaId != null) {
          this.ubicacionFijaCartas.set(item.cartaPartidaId, { lugar, slot });
        }
        if (item.carta?.cartaId != null) {
          this.ubicacionFijaCartas.set(`cid-${item.carta.cartaId}`, { lugar, slot });
        }
      }
      return { lugar, slot };
    }

    // Ubicación fija inmutable previamente registrada para esta carta:
    if (item.cartaPartidaId != null && this.ubicacionFijaCartas.has(item.cartaPartidaId)) {
      const fijada = this.ubicacionFijaCartas.get(item.cartaPartidaId)!;
      return { lugar: fijada.lugar, slot: item.indice ?? fijada.slot };
    }
    if (item.carta?.cartaId != null && this.ubicacionFijaCartas.has(`cid-${item.carta.cartaId}`)) {
      const fijada = this.ubicacionFijaCartas.get(`cid-${item.carta.cartaId}`)!;
      return { lugar: fijada.lugar, slot: item.indice ?? fijada.slot };
    }

    if (anterior) {
      const previa = anterior.cartasMesa.find(
        (c) =>
          (item.cartaPartidaId != null && c.carta.cartaPartidaId === item.cartaPartidaId) ||
          (item.carta?.cartaId != null && c.carta.cartaId === item.carta.cartaId),
      );
      if (previa && previa.lugar) {
        const slot = item.indice ?? previa.slot ?? 0;
        if (item.cartaPartidaId != null) {
          this.ubicacionFijaCartas.set(item.cartaPartidaId, { lugar: previa.lugar, slot });
        }
        if (item.carta?.cartaId != null) {
          this.ubicacionFijaCartas.set(`cid-${item.carta.cartaId}`, { lugar: previa.lugar, slot });
        }
        return {
          lugar: previa.lugar,
          slot: item.indice ?? previa.slot,
        };
      }
    }

    let lugarDeducido: NombreLugar | null = null;
    if (zonas.izquierda.zonaPartidaId === item.zonaPartidaId) {
      lugarDeducido = 'izquierda';
    } else if (zonas.derecha.zonaPartidaId === item.zonaPartidaId) {
      lugarDeducido = 'derecha';
    } else {
      const lugarMapeado = mapaZonaLugar.get(item.zonaPartidaId);
      if (lugarMapeado) {
        lugarDeducido = lugarMapeado;
      }
    }

    if (lugarDeducido) {
      const slotDeducido = item.indice ?? 0;
      if (item.cartaPartidaId != null) {
        this.ubicacionFijaCartas.set(item.cartaPartidaId, { lugar: lugarDeducido, slot: slotDeducido });
      }
      if (item.carta?.cartaId != null) {
        this.ubicacionFijaCartas.set(`cid-${item.carta.cartaId}`, { lugar: lugarDeducido, slot: slotDeducido });
      }
      return { lugar: lugarDeducido, slot: item.indice ?? null };
    }

    console.warn(
      '[PartidaServicio] Carta con zonaPartidaId desconocido (no mapeado a ningún lugar):',
      {
        cartaId: item.carta?.cartaId,
        cartaPartidaId: item.cartaPartidaId,
        zonaPartidaId: item.zonaPartidaId,
        lado: item.lado,
      },
    );
    return { lugar: null, slot: null };
  }

  private cartaMesaDesdeApi(
    item: CartaEnMesaApi,
    lugar: NombreLugar,
    slot?: number | null,
    anterior?: EstadoReal | null,
  ): CartaMesaVista {
    let cartaPrevia: Carta | undefined;
    if (anterior) {
      const match = anterior.cartasMesa.find(
        (c) =>
          (item.cartaPartidaId != null && c.carta.cartaPartidaId === item.cartaPartidaId) ||
          (item.carta?.cartaId != null && c.carta.cartaId === item.carta.cartaId),
      );
      if (match) {
        cartaPrevia = match.carta;
      }
    }

    const estaOculta = item.oculta && (!cartaPrevia || cartaPrevia.oculta);

    let carta: Carta;
    if (estaOculta || !item.carta) {
      if (cartaPrevia && !cartaPrevia.oculta) {
        carta = cartaPrevia;
      } else {
        carta = this.cartaOculta(item.cartaPartidaId);
      }
    } else {
      carta = this.cartaDesdeApi(item.carta, {
        cartaPartidaId: item.cartaPartidaId,
        poderActual: item.poderActual,
        poderBase: item.carta.poder,
      });

      // Si la carta del servidor vino sin imagen o la carta previa ya tenía imagen establecida, conservarla
      if (cartaPrevia?.imagenUrl && (!item.carta.imagenUrl || !carta.imagenUrl)) {
        carta = {
          ...carta,
          imagenUrl: cartaPrevia.imagenUrl,
        };
      }
    }

    // Normalizar la URL de la imagen si está presente
    if (carta.imagenUrl) {
      carta = {
        ...carta,
        imagenUrl: normalizarUrlImagen(carta.imagenUrl) ?? carta.imagenUrl,
      };
    } else if (!carta.oculta) {
      // Si la carta está revelada pero vino sin imagenUrl, buscar en FOTOS_CARTAS_CATALOGO o CARTAS_MOCK
      const nombreNorm = normalizar(carta.nombre);
      const urlCatalogo = FOTOS_CARTAS_CATALOGO[nombreNorm];
      if (urlCatalogo) {
        carta = {
          ...carta,
          imagenUrl: urlCatalogo,
        };
      } else {
        const mock = CARTAS_MOCK.find(
          (m) =>
            (carta.cartaId != null && (m.id === String(carta.cartaId) || m.id === `c-${carta.cartaId}`)) ||
            (m.nombre && normalizar(m.nombre) === nombreNorm),
        );
        if (mock?.imagenUrl) {
          carta = {
            ...carta,
            imagenUrl: normalizarUrlImagen(mock.imagenUrl) ?? mock.imagenUrl,
          };
        }
      }
    }

    return {
      carta,
      zonaPartidaId: item.zonaPartidaId ?? null,
      lado: item.lado,
      slot: slot !== undefined ? slot : (item.indice ?? null),
      lugar,
    };
  }

  private cartaDesdeApi(
    carta: CartaApi,
    opciones: {
      readonly cartaPartidaId?: number;
      readonly poderActual?: number | null;
      readonly poderBase?: number | null;
      readonly jugable?: boolean;
    } = {},
  ): Carta {
    const poderBase = opciones.poderBase ?? carta.poder;
    const poderActual = opciones.poderActual ?? carta.poder;

    const urlNormal = normalizarUrlImagen(carta.imagenUrl);
    let urlFinal = urlNormal ?? '';
    if (!urlFinal && carta.nombre) {
      const nombreNorm = normalizar(carta.nombre);
      const urlCatalogo = FOTOS_CARTAS_CATALOGO[nombreNorm];
      if (urlCatalogo) {
        urlFinal = urlCatalogo;
      } else {
        const mock = CARTAS_MOCK.find(
          (m) =>
            (carta.cartaId != null && (m.id === String(carta.cartaId) || m.id === `c-${carta.cartaId}`)) ||
            (m.nombre && normalizar(m.nombre) === nombreNorm),
        );
        if (mock?.imagenUrl) {
          urlFinal = normalizarUrlImagen(mock.imagenUrl) ?? mock.imagenUrl;
        }
      }
    }

    return {
      id:
        opciones.cartaPartidaId !== undefined
          ? `cp-${opciones.cartaPartidaId}`
          : String(carta.cartaId),
      cartaId: carta.cartaId,
      cartaPartidaId: opciones.cartaPartidaId,
      nombre: carta.nombre || 'Carta',
      imagenUrl: urlFinal,
      rareza: rarezaDesdeNombre(carta.rareza),
      categoria: categoriaCartaDesdeNombre(carta.categoria),
      // Adaptador retrocompatible de contrato con el backend:
      // quitar el viejo (costoCupon) cuando el back lo publique
      atributoIzquierdo:
        (carta as { costeTicket?: number }).costeTicket ?? carta.costoCupon ?? 0,
      atributoDerecho: poderActual,
      poderBase,
      obtenida: true,
      jugable: opciones.jugable,

      habilidad: carta.habilidad,
      descripcion: carta.descripcion,
      descripcionHabilidad:
        carta.habilidad?.descripcion ??
        this.generarDescripcionHabilidad(carta.habilidad),
      efectosCategoria: this.parsearEfectosHabilidad(carta.habilidad),
    };
  }

  private parsearEfectosHabilidad(habilidad: HabilidadApi | null): EfectoCategoriaCarta[] {
    if (!habilidad || !habilidad.categoriaObjetivo) {
      return [];
    }

    const cat = categoriaCartaDesdeNombre(habilidad.categoriaObjetivo);
    const tipo =
      (habilidad.valor !== null && habilidad.valor < 0) ||
      habilidad.tipo?.toLowerCase().includes('reduc')
        ? 'baja'
        : 'sube';

    return [
      {
        tipo,
        categoria: cat,
        valor: habilidad.valor,
      },
    ];
  }

  /** Genera texto de la habilidad si el servidor no envió descripción directa. */
  private generarDescripcionHabilidad(habilidad: HabilidadApi | null): string | null {
    if (!habilidad) {
      return null;
    }
    if (habilidad.descripcion) {
      return habilidad.descripcion;
    }
    const valor = habilidad.valor ?? 0;
    const tipo = (habilidad.tipo ?? '')
      .trim()
      .replace(/-/g, '_')
      .replace(/\s+/g, '_')
      .toUpperCase();
    const cat = habilidad.categoriaObjetivo || '';

    switch (tipo) {
      case 'AUMENTAR_PODER_ALIADOS_CERCANOS':
      case 'BUFF_ALIADOS_CERCANOS':
        return `+${valor} de poder a las cartas aliadas a su lado.`;
      case 'AUMENTAR_PODER_ALIADO_ALEATORIO':
      case 'BUFF_ALIADO_ALEATORIO':
      case 'PODER_ALIADO_ALEATORIO':
        return `+${valor} de poder a una carta aliada aleatoria en esta zona.`;
      case 'REDUCIR_PODER_RIVAL_ALEATORIO':
      case 'DEBUFF_RIVAL_ALEATORIO':
      case 'REDUCIR_RIVAL_ALEATORIO':
        return `-${Math.abs(valor)} de poder a una carta rival aleatoria en esta zona.`;
      case 'REDUCIR_PODER_RIVAL_ENFRENTE':
      case 'DEBUFF_RIVAL_ENFRENTE':
      case 'REDUCIR_RIVAL_ENFRENTE':
        return `-${Math.abs(valor)} de poder a la carta rival que esté enfrente.`;
      case 'AUMENTAR_PODER_CATEGORIA':
      case 'BUFF_CATEGORIA':
        return `+${valor} de poder a las cartas aliadas de ${cat || 'su categoría'}.`;
      case 'REDUCIR_PODER_RIVAL_CATEGORIA':
      case 'DEBUFF_CATEGORIA':
      case 'REDUCIR_RIVAL_CATEGORIA':
        return `-${Math.abs(valor)} de poder a las cartas rivales de ${cat || 'su categoría'}.`;
      case 'AUMENTAR_PODER_PROPIO':
      case 'BONUS_PROPIO':
      case 'PODER_PROPIO':
        return `+${valor} de poder propio al revelarse.`;
      case 'AUMENTAR_PODER_ALIADOS_ZONA':
      case 'BUFF_ALIADOS_ZONA':
      case 'PODER_ALIADOS_ZONA':
        return `+${valor} de poder a todas sus cartas en esta zona.`;
      case 'AUMENTAR_PODER_MISMA_FILA':
      case 'BUFF_MISMA_FILA':
        return `+${valor} de poder a todas sus cartas en la misma fila de la ronda.`;
      case 'REDUCIR_PODER_RIVAL_ZONA':
      case 'DEBUFF_RIVAL':
      case 'REDUCIR_RIVAL_ZONA':
        return `-${Math.abs(valor)} de poder a todas las cartas rivales en esta zona.`;
      case 'REEMPLAZAR_ZONA':
        return 'Al revelarse, cambia esta zona por una nueva zona sorpresa del catálogo.';
      case 'ROBAR_CARTA':
      case 'ROBO_CARTA':
      case 'DRAW':
        return `Roba ${valor || 1} carta(s) adicional(es) al jugarse.`;
      case 'TRANSFORMAR_CARTA':
        return 'Transforma esta carta al revelarse.';
      default:
        return valor !== 0 ? `Efecto: ${valor > 0 ? '+' : ''}${valor} de poder.` : null;
    }
  }

  /** Reverso de una carta que el rival todavía no reveló. */
  private cartaOculta(cartaPartidaId: number): Carta {
    return {
      id: `oculta-${cartaPartidaId}`,
      cartaPartidaId,
      nombre: 'Carta oculta',
      imagenUrl: '',
      rareza: 'comun',
      categoria: CATEGORIA_POR_DEFECTO,
      atributoIzquierdo: 0,
      atributoDerecho: 0,
      obtenida: true,
      oculta: true,
    };
  }

  private rarezaDesdeNombre(valor: string): RarezaCarta {
    return rarezaDesdeNombre(valor);
  }

  /** Traduce el resultado de la ronda sin recalcular ningún puntaje. */
  private armarResultado(
    resultado: ResultadoRondaApi | null,
    estado: EstadoPartidaApi,
  ): ResultadoRonda | null {
    if (!resultado) {
      return null;
    }

    const nombres = new Map<number, string>();

    estado.zonas.forEach((zona) => nombres.set(zona.zonaPartidaId, zona.nombre));
    resultado.zonasNuevas.forEach((zona) => nombres.set(zona.zonaPartidaId, zona.nombre));

    const zonas: ResultadoZonaRonda[] = resultado.zonas.map((zona) => ({
      zonaPartidaId: zona.zonaPartidaId,
      nombreZona: nombres.get(zona.zonaPartidaId) ?? 'Zona',
      propio: zona.puntajePropio,
      rival: zona.puntajeRival,
      ganador: zona.ganador,
      puntosGanadosPropio: zona.puntosGanadosPropio,
      puntosGanadosRival: zona.puntosGanadosRival,
    }));

    // Cartas reveladas del rival en esta resolución
    const reveladasValidas = (resultado.cartasReveladas ?? []).filter(
      (c) => c.lado === 'rival' && !c.oculta && c.carta != null,
    );

    let cartasRivalesParaResultado: readonly CartaEnMesaApi[] = reveladasValidas;
    if (cartasRivalesParaResultado.length === 0) {
      // Si no vienen en cartasReveladas ni en cartasEnMesa, respaldo de zonas[].cartas
      const tieneRivalesEnMesa = estado.cartasEnMesa.some((c) => c.lado === 'rival' && !c.oculta);
      if (!tieneRivalesEnMesa) {
        const rivalesZonas: CartaEnMesaApi[] = [];
        estado.zonas.forEach((z) => {
          (z.cartas ?? []).forEach((c) => {
            if (c.lado === 'rival' && !c.oculta && c.carta != null) {
              rivalesZonas.push({
                ...c,
                zonaPartidaId: c.zonaPartidaId ?? z.zonaPartidaId,
              });
            }
          });
        });
        cartasRivalesParaResultado = rivalesZonas;
      }
    }

    const cartasReveladasRival: CartaReveladaRival[] = cartasRivalesParaResultado.map((c) => ({
      nombre: c.carta!.nombre,
      poder: c.poderActual ?? c.carta!.poder,
      nombreZona: (c.zonaPartidaId != null ? nombres.get(c.zonaPartidaId) : null) ?? 'Zona',
    }));

    const fin = resultado.fin;
    const ganador = fin?.ganador ?? null;

    return {
      numero: resultado.ronda,
      zonas,
      puntosPropio: resultado.puntosTotalesPropio,
      puntosRival: resultado.puntosTotalesRival,
      terminada: fin !== null,
      ganador,
      motivo: fin?.motivo ?? null,
      gane: ganador === null || ganador === 'empate' ? null : ganador === 'propio',
      cartasReveladasRival,
    };
  }

  /** Cuenta regresiva de la ronda y cierre automático cuando vence el tiempo. */
  private tickReloj(): void {
    if (!this.modoRealSignal()) {
      return;
    }

    const estado = this.estadoRealSignal();

    if (!estado || estado.terminada) {
      return;
    }

    if (estado.listo) {
      // Si el jugador ya confirmó y está esperando al rival, aceleramos la consulta
      // para que cuando el rival confirme la resolución sea inmediata (cada 2 segundos).
      if (!this.sincronizando && Date.now() - this.ultimoPollingTimestamp >= 2000) {
        this.consultarEstado();
      }
      return;
    }

    let restantes = 0;
    if (estado.finDeRondaMs) {
      const ahoraServidor = Date.now() - estado.desfaseServidorMs;
      restantes = Math.max(0, Math.ceil((estado.finDeRondaMs - ahoraServidor) / 1000));
    } else {
      const transcurridos = Math.floor((Date.now() - estado.momentoReferencia) / 1000);
      restantes = Math.max(0, estado.segundosIniciales - transcurridos);
    }

    this.segundosSignal.set(restantes);

    if (restantes === 0 && !this.rondaCerradaSignal() && !this.confirmandoSignal()) {
      this.rondaCerradaSignal.set(true);
      this.cerrarRonda();
    }
  }

  /** Heartbeat independiente de la visibilidad de la pestaña. */
  private enviarLatido(): void {
    if (!this.modoRealSignal()) {
      return;
    }

    const estado = this.estadoRealSignal();

    if (!estado || estado.terminada) {
      return;
    }

    this.partidaApi
      .enviarLatido(estado.partidaId)
      .pipe(catchError(() => EMPTY))
      .subscribe();
  }

  /** Polling pausado con la pestaña oculta. */
  private consultarEstado(): void {
    if (!this.modoRealSignal() || this.sincronizando) {
      return;
    }

    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      return;
    }

    this.sincronizarEstado(false);
  }

  private sincronizarEstado(mostrarError: boolean): void {
    if (!this.modoRealSignal() || this.sincronizando) {
      return;
    }

    const estado = this.estadoRealSignal();

    if (!estado || estado.terminada) {
      return;
    }

    const epoca = this.epoca;
    const partidaId = estado.partidaId;
    const rondaActual = estado.ronda;
    const momentoConsulta = Date.now();
    const secuenciaConsulta = this.secuenciaJugadas;

    this.sincronizando = true;
    this.ultimoPollingTimestamp = Date.now();

    this.partidaApi
      .obtenerEstado(partidaId)
      .pipe(
        finalize(() => {
          if (this.esEpocaActual(epoca)) {
            this.sincronizando = false;
          }
        }),
      )
      .subscribe({
        next: (nuevoEstado) => {
          if (!this.esEpocaActual(epoca) || !this.esPartidaActual(partidaId)) {
            return;
          }

          const cartasPropioActual = (this.estadoRealSignal()?.cartasMesa ?? []).filter(
            (c) => c.lado === 'propio',
          ).length;
          const cartasPropioServidor = (nuevoEstado.cartasEnMesa ?? []).filter(
            (c) => c.lado === 'propio',
          ).length;

          // Ignorar respuestas de polling si hay acciones en curso o si la consulta salió antes de una mutación
          if (
            this.colaJugadas.length > 0 ||
            this.jugandoEnCurso ||
            this.enviandoCartaSignal() ||
            this.confirmandoSignal() ||
            secuenciaConsulta < this.secuenciaJugadas ||
            momentoConsulta < this.ultimaJugadaTimestamp ||
            (nuevoEstado.ronda === rondaActual && cartasPropioServidor < cartasPropioActual && !this.esFinal(nuevoEstado))
          ) {
            console.warn('[PartidaServicio] Se descartó respuesta de polling originada antes de una jugada', {
              enCola: this.colaJugadas.length,
              enCurso: this.jugandoEnCurso,
              enviando: this.enviandoCartaSignal(),
              cartasPropioActual,
              cartasPropioServidor,
              secuenciaConsulta,
              secuenciaActual: this.secuenciaJugadas,
              momentoConsulta,
              ultimaJugada: this.ultimaJugadaTimestamp,
            });
            return;
          }

          if (nuevoEstado.ronda < rondaActual) {
            console.warn('[PartidaServicio] Se descartó respuesta de polling con ronda menor', {
              recibido: nuevoEstado.ronda,
              actual: rondaActual,
            });
            return;
          }

          this.aplicarEstado(nuevoEstado);

          if (this.esFinal(nuevoEstado)) {
            this.detenerSincronizacion();
          }
        },
        error: (error: unknown) => {
          if (!this.esEpocaActual(epoca)) {
            return;
          }

          const status = this.statusDe(error);

          if (status === 404 || status === 403) {
            this.borrarPartidaId();
            this.limpiarEstado();
            return;
          }

          if (mostrarError) {
            this.registrarError(error, false);
          }
        },
      });
  }

  /** Devuelve una clave estable para reintentar exactamente la misma acción. */
  private clavePara(tipo: string, firma: string): string {
    const actual = this.clavesEnCurso.get(tipo);

    if (actual?.firma === firma) {
      return actual.clave;
    }

    const base = `${tipo}-${firma}-${this.generarId()}`;
    const clave = base.length > 128 ? base.slice(0, 128) : base;

    this.clavesEnCurso.set(tipo, { firma, clave });

    return clave;
  }

  private olvidarClave(tipo: string): void {
    this.clavesEnCurso.delete(tipo);
  }

  /**
   * Olvida cualquier clave de idempotencia ('jugar' o 'retirar') asociada a una carta,
   * permitiendo que al retirarla y volverla a jugar use una clave fresca sin bloqueos.
   */
  private olvidarClavesDeCarta(cartaPartidaId?: number | null, cartaId?: number | string | null): void {
    const ids: string[] = [];
    if (cartaPartidaId != null) ids.push(String(cartaPartidaId));
    if (cartaId != null) ids.push(String(cartaId));
    if (ids.length === 0) return;

    for (const [tipo, entry] of this.clavesEnCurso.entries()) {
      if (ids.some((id) => entry.firma.includes(`:${id}:`) || entry.firma.endsWith(`:${id}`))) {
        this.clavesEnCurso.delete(tipo);
      }
    }
  }

  private generarId(): string {
    const cripto = globalThis.crypto;

    if (typeof cripto?.randomUUID === 'function') {
      return cripto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  private esFinal(estado: EstadoPartidaApi): boolean {
    return normalizar(estado.estado) === 'finalizada';
  }

  /** Evita que una respuesta vieja resucite o pise otra partida. */
  private esPartidaActual(partidaId: number): boolean {
    return this.modoRealSignal() && this.estadoRealSignal()?.partidaId === partidaId;
  }

  /** Evita que una respuesta vieja pise el estado de una partida nueva. */
  private esEpocaActual(epoca: number): boolean {
    return epoca === this.epoca;
  }

  private statusDe(error: unknown): number | null {
    const status = (error as { status?: number })?.status;

    return typeof status === 'number' ? status : null;
  }

  private registrarError(error: unknown, resincronizar: boolean): void {
    const mensaje = this.mensajeDeError(error);
    const status = this.statusDe(error);

    this.errorSignal.set(mensaje);
    toast.error(mensaje);

    if (resincronizar && (status === 409 || status === 400)) {
      this.sincronizarEstado(false);
    }
  }

  private limpiarEstado(): void {
    this.epoca += 1;
    this.detenerSincronizacion();
    this.borrarPartidaId();
    this.modoRealSignal.set(false);
    this.estadoRealSignal.set(null);
    this.resultadoSignal.set(null);
    this.resultadoFinalSignal.set(null);
    this.historialRondasSignal.set([]);
    this.deltasSignal.set(DELTAS_VACIOS);
    this.anuncioSignal.set('');
    this.segundosSignal.set(0);
    this.errorSignal.set(null);
    this.rondaCerradaSignal.set(false);
    this.cargandoSignal.set(false);
    this.enviandoCartaSignal.set(false);
    this.confirmandoSignal.set(false);
    this.sincronizando = false;
    this.clavesEnCurso.clear();
    this.cartasConfirmadasRonda.clear();
    this.colaJugadas.length = 0;
    this.jugandoEnCurso = false;
    this.pendienteFinalizar = false;
    this.ultimaJugadaTimestamp = 0;
    this.secuenciaJugadas = 0;
    this.ubicacionFijaCartas.clear();
  }

  private guardarPartidaId(partidaId: number): void {
    try {
      localStorage.setItem(CLAVE_PARTIDA, String(partidaId));
    } catch {
      // Sin localStorage no hay reconexión, pero la partida sigue.
    }
  }

  private leerPartidaId(): number | null {
    try {
      const guardado = Number(localStorage.getItem(CLAVE_PARTIDA));

      return Number.isInteger(guardado) && guardado > 0 ? guardado : null;
    } catch {
      return null;
    }
  }

  private borrarPartidaId(): void {
    try {
      localStorage.removeItem(CLAVE_PARTIDA);
    } catch {
      // Sin localStorage no hay nada que borrar.
    }
  }

  /** Arma el mensaje a partir de lo que devuelve el backend. */
  private mensajeDeError(error: unknown): string {
    const cuerpo = (
      error as { error?: { mensaje?: string; message?: string; errors?: Record<string, string[]> } }
    )?.error;

    if (cuerpo?.mensaje) {
      return cuerpo.mensaje;
    }

    if (cuerpo?.message) {
      return cuerpo.message;
    }

    if (cuerpo?.errors) {
      const textos = Object.values(cuerpo.errors).flat();

      if (textos.length > 0) {
        return textos.slice(0, 3).join(' ');
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'No se pudo completar la jugada. Intentá de nuevo.';
  }
}
