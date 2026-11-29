import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";
import { sanitizarNombreJugador } from "@compartidos/utilidades/nombre-jugador";
import { ModoJuego, esModoJuego } from "@app/modelos/modo-juego.model";
import { EmparejamientoService } from "@app/servicios/emparejamiento.service";
import { GsapService } from "@app/servicios/gsap.service";

const MODO_POR_DEFECTO: ModoJuego = "pvp";

@Component({
  selector: "app-pantalla-carga-juego",
  templateUrl: "./pantalla-carga-juego.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PantallaCargaJuego {
  private readonly ruta = inject(ActivatedRoute);
  private readonly emparejamiento = inject(EmparejamientoService);
  private readonly gsapService = inject(GsapService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  private readonly modo = this.leerModoDeLaRuta();

  // toSignal se desuscribe solo cuando la pantalla se destruye.
  protected readonly encontrado = toSignal(
    this.emparejamiento.buscarPartida(this.modo),
    {
      initialValue: false,
    },
  );

  readonly nombrePropio = input<string>("");
  readonly nombreRival = input<string>("");

  protected readonly nombrePropioSeguro = computed(() =>
    sanitizarNombreJugador(this.nombrePropio(), "Jugador"),
  );
  protected readonly nombreRivalSeguro = computed(() =>
    sanitizarNombreJugador(
      this.nombreRival(),
      this.modo === "pvp" ? "Rival" : "Bot",
    ),
  );

  protected readonly manoRival = computed(() =>
    this.modo === "pvp"
      ? "imagenes/pantalla-carga-juego/mano-falti.png"
      : "imagenes/pantalla-carga-juego/mano-bot.png",
  );

  protected readonly anuncio = computed(() =>
    this.encontrado()
      ? `${this.nombrePropioSeguro()} contra ${this.nombreRivalSeguro()}. ¡A luchar!`
      : "Cargando...",
  );

  constructor() {
    // Los elementos del encuentro recién existen después de que `encontrado` pasa a true,
    // por eso la animación se arma después del próximo render.
    effect(() => {
      if (this.encontrado()) {
        afterNextRender(() => this.animarEncuentro(), {
          injector: this.injector,
        });
      }
    });
  }

  private animarEncuentro(): void {
    if (this.gsapService.movimientoReducido()) {
      return;
    }

    const { gsap } = this.gsapService;

    this.gsapService.crearContexto(
      this.host.nativeElement,
      () => {
        // Cada valor se calcula con la posición real del elemento para que arranque fuera de la pantalla.
        const desdeIzquierda = (_i: number, el: Element) =>
          -(el.getBoundingClientRect().right + 24);
        const desdeDerecha = (_i: number, el: Element) =>
          window.innerWidth - el.getBoundingClientRect().left + 24;
        const desdeArriba = (_i: number, el: Element) =>
          -(el.getBoundingClientRect().bottom + 24);
        const desdeAbajo = (_i: number, el: Element) =>
          window.innerHeight - el.getBoundingClientRect().top + 24;

        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from('[data-anim="nombre-propio"]', {
            x: desdeIzquierda,
            duration: 0.7,
          })
          .from(
            '[data-anim="nombre-rival"]',
            { x: desdeDerecha, duration: 0.7 },
            "<",
          )
          .from(
            '[data-anim="versus"]',
            { y: desdeArriba, duration: 0.6, ease: "back.out(1.6)" },
            0.25,
          )
          .from(
            '[data-anim="luchar"]',
            { y: desdeAbajo, duration: 0.7, ease: "back.out(1.2)" },
            0.6,
          )
          .from(
            '[data-anim="mano-rival"]',
            { y: desdeArriba, duration: 0.8, ease: "back.out(1.2)" },
            0.6,
          )
          .from(
            '[data-anim="mano-usuario"]',
            { y: desdeAbajo, duration: 0.8, ease: "back.out(1.2)" },
            0.7,
          );
      },
      this.destroyRef,
    );
  }

  private leerModoDeLaRuta(): ModoJuego {
    const modoRuta: unknown = this.ruta.snapshot.data["modo"];
    return esModoJuego(modoRuta) ? modoRuta : MODO_POR_DEFECTO;
  }
}
