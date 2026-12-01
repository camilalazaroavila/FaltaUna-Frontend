import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import { Plan } from '@modelos/plan.model';
import { CuadroPlan } from '@compartidos/componentes/empresa/cuadro-plan/cuadro-plan';

/**
 * Tarjeta de un plan del flujo de empresa:
 * Cuadro sketch estilizado de la landing (app-cuadro-plan), beneficios, precio y botón de selección.
 */
@Component({
  selector: 'app-tarjeta-plan',
  standalone: true,
  imports: [CuadroPlan],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }

    .tarjeta-plan-alta {
      background-color: #ffffff;
      border-radius: 2rem;
      box-shadow: 6px 6px 0 #584462;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    @media (min-width: 768px) {
      .tarjeta-plan-alta {
        border-radius: 2.5rem;
        box-shadow: 8px 8px 0 #584462;
      }

      .tarjeta-plan-alta:hover {
        transform: translateY(-4px);
        box-shadow: 10px 10px 0 #584462;
      }
    }

    /* Resolución 1366x768: planes un poco más grandes y holgados */
    @media (min-width: 1280px) and (max-width: 1439px) {
      .tarjeta-plan-alta {
        padding: 1.5rem 1.5rem 1.75rem;
        max-width: 24rem;
      }

      .tarjeta-plan-alta__cuadro {
        max-width: 290px;
      }

      .tarjeta-plan-alta__beneficios {
        max-width: 290px;
        margin-top: 1rem;
        gap: 0.55rem;
        font-size: 0.9375rem;
      }

      .tarjeta-plan-alta__pie {
        margin-top: 1.25rem;
      }

      .tarjeta-plan-alta__precio {
        font-size: 2.25rem;
      }

      .tarjeta-plan-alta__periodo {
        font-size: 1.35rem;
      }

      .tarjeta-plan-alta__cta {
        max-width: 270px;
        padding-top: 0.7rem;
        padding-bottom: 0.7rem;
        font-size: 0.875rem;
      }
    }
  `],
  template: `
    <article class="tarjeta-plan-alta flex h-full flex-col items-center justify-between text-texto-primario w-full max-w-sm lg:max-w-md 2xl:max-w-lg mx-auto px-4 py-5 sm:px-6 sm:py-6 2xl:px-8 2xl:py-8">
      <div class="flex flex-col items-center w-full">
        <!-- Cuadro orgánico estilizado reutilizado de la landing de empresa -->
        <div class="tarjeta-plan-alta__cuadro w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[320px] xl:max-w-[240px] 2xl:max-w-[400px] aspect-[240/180] flex items-center justify-center transition-transform hover:scale-[1.02]">
          <app-cuadro-plan [tipo]="plan().id" [titulo]="plan().nombre" />
        </div>

        <!-- Lista de beneficios alineada a la izquierda en negrita -->
        <ul class="tarjeta-plan-alta__beneficios mt-3 sm:mt-4 xl:mt-2.5 2xl:mt-7 flex flex-col gap-1.5 sm:gap-2 xl:gap-1.5 2xl:gap-3 w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[320px] xl:max-w-[240px] 2xl:max-w-[400px] mx-auto text-left font-cuerpo font-bold text-xs sm:text-sm xl:text-xs 2xl:text-lg text-[#122B2E] pl-1 sm:pl-2">
          @for (beneficio of plan().beneficios; track beneficio) {
            <li class="flex items-start gap-2 2xl:gap-3.5">
              <svg
                class="size-3.5 2xl:size-4 shrink-0 mt-0.5 text-[#675679]"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 1.5 C8 1.5 3 7 3 10.8 C3 13.5 5.2 15.5 8 15.5 C10.8 15.5 13 13.5 13 10.8 C13 7 8 1.5 8 1.5 Z" />
              </svg>
              <span class="leading-snug font-bold">{{ beneficio }}</span>
            </li>
          }
        </ul>
      </div>

      <div class="tarjeta-plan-alta__pie mt-4 sm:mt-6 xl:mt-3 2xl:mt-10 flex flex-col items-center w-full">
        <!-- Precio -->
        <div class="mb-2 sm:mb-3 xl:mb-2 2xl:mb-5 text-center">
          <span class="tarjeta-plan-alta__precio font-titulo text-3xl sm:text-4xl xl:text-3xl 2xl:text-6xl font-extrabold text-[#122B2E] tracking-tight">
            \${{ precioFormateado() }}
          </span>
          <span class="tarjeta-plan-alta__periodo font-titulo text-xl sm:text-2xl xl:text-xl 2xl:text-3xl font-bold text-[#122B2E]">/mes</span>
        </div>

        <!-- Botón de selección -->
        <button
          type="button"
          class="tarjeta-plan-alta__cta w-full max-w-xs sm:max-w-sm xl:max-w-[220px] 2xl:max-w-md py-2.5 sm:py-3 xl:py-2 2xl:py-4 px-4 sm:px-6 xl:px-4 2xl:px-8 rounded-full bg-[#0D2E33] hover:bg-[#15464d] text-white font-titulo text-xs sm:text-sm xl:text-xs 2xl:text-base uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-md hover:scale-[1.02] active:scale-[0.98]"
          (click)="elegir.emit(plan())"
        >
          ELEGIR PLAN {{ plan().nombre.toUpperCase() }}
        </button>
      </div>
    </article>
  `,
})
export class TarjetaPlan {
  readonly plan = input.required<Plan>();
  readonly cargando = input<boolean>(false);

  readonly elegir = output<Plan>();

  protected readonly precioFormateado = computed(() =>
    this.plan().precio.toLocaleString('es-AR'),
  );
}