import { Routes } from "@angular/router";
import { rolGuard } from "@app/guardias/rol.guard";
import { planElegidoGuard } from "@app/guardias/plan-elegido.guard";
import { empresaRegistradaGuard } from "@app/guardias/empresa-registrada.guard";
import { isDevMode } from "@angular/core";
import { empresaSinAltaGuard } from "./guardias/empresa-sin-alta.guard";

/**
 * Rutas de la aplicación.
 *
 * El flujo real de usuarios entra por `login`; los dashboards quedan detrás de
 * `rolGuard`, que valida contra el rol del token. La ruta raíz es la landing
 * pública y desde ella se accede a `login` y `registro`.
 *
 * `componentes` es el banco de pruebas visual del sistema de diseño y no forma
 * parte del flujo de producto.
 */
const cargaJuego = () =>
  import("./paginas/pantalla-carga-juego/pantalla-carga-juego").then(
    (m) => m.PantallaCargaJuego,
  );

const rutasDev: Routes = isDevMode()
  ? [
      {
        path: "componentes",
        title: "Galería de componentes · Falta Una",
        loadComponent: () =>
          import("@paginas/galeria-componentes/galeria-componentes").then(
            (m) => m.GaleriaComponentes,
          ),
      },
    ]
  : [];

export const routes: Routes = [
  {
    path: "",
    pathMatch: "full",
    title: "Falta Una · Coleccioná y ganá",
    loadComponent: () =>
      import("@paginas/landing/landing").then((m) => m.Landing),
  },

  {
    path: "empresa/landing",
    title: "Falta Una · Para empresas",
    loadComponent: () =>
      import("@paginas/landing-empresa/landing-empresa").then(
        (m) => m.LandingEmpresa,
      ),
  },

  {
    path: "login",
    title: "Ingresar · Falta Una",
    loadComponent: () => import("@paginas/login/login").then((m) => m.Login),
  },

  {
    path: "registro",
    title: "Crear usuario · Falta Una",
    loadComponent: () =>
      import("@paginas/registro/registro").then((m) => m.Registro),
  },

  {
    path: "usuario",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/usuario-dashboard/usuario-dashboard").then(
        (m) => m.UsuarioDashboard,
      ),
  },
  {
    path: "usuario/jugar",
    title: "Jugar · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/pantalla-inicial-juego/pantalla-inicial-juego").then(
        (m) => m.PantallaInicialJuego,
      ),
  },

  /*Ruta del tutorial. PvP y contra la IA tienen su propia pantalla más abajo.*/
  {
    path: "juego/tutorial",
    loadComponent: cargaJuego,
    data: { modo: "tutorial" },
  },

  {
    path: "usuario/tutorial",
    title: "Tutorial · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/tutorial/tutorial").then((m) => m.Tutorial),
  },
  {
    path: "usuario/cupones",
    title: "Mis cupones · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/usuario-cupones/usuario-cupones").then(
        (m) => m.UsuarioCupones,
      ),
  },
  {
    path: "usuario/canjear-codigo",
    title: "Canjear código · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/canjear-codigo/canjear-codigo").then(
        (m) => m.CanjearCodigo,
      ),
  },
  {
    path: "usuario/mis-cartas",
    title: "Mis cartas · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/mis-cartas/mis-cartas").then((m) => m.MisCartas),
  },

  {
    path: "usuario/mi-baraja",
    title: "Mi baraja · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/mi-baraja/mi-baraja").then((m) => m.MiBaraja),
  },

  {
    path: "usuario/misiones",
    title: "Misiones · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/misiones/misiones").then((m) => m.Misiones),
  },

  {
    path: "usuario/misiones/pity",
    title: "PT System · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("@paginas/misiones-pity/misiones-pity").then(
        (m) => m.MisionesPity,
      ),
  },

  {
    path: "usuario/albumes",
    title: "Álbumes · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("./paginas/albumes/albumes").then((m) => m.Albumes),
  },

  {
    path: "usuario/intercambio",
    title: "Intercambio · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("./paginas/intercambio/menu/intercambio-menu").then(
        (m) => m.IntercambioMenu,
      ),
  },
  {
    path: "usuario/intercambio/coleccionistas",
    title: "Buscar coleccionistas · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("./paginas/intercambio/coleccionistas/intercambio-coleccionistas").then(
        (m) => m.IntercambioColeccionistas,
      ),
  },
  {
    path: "usuario/intercambio/ofrecer/:coleccionistaId",
    title: "Elegir carta para intercambiar · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("./paginas/intercambio/ofrecer-carta/intercambio-ofrecer-carta").then(
        (m) => m.IntercambioOfrecerCarta,
      ),
  },
  {
    path: "usuario/intercambio/responder/:intercambioId",
    title: "Responder intercambio · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("./paginas/intercambio/ofrecer-carta/intercambio-ofrecer-carta").then(
        (m) => m.IntercambioOfrecerCarta,
      ),
  },
  {
    path: "usuario/intercambio/activos",
    title: "Intercambios activos · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("./paginas/intercambio/activos/intercambio-activos").then(
        (m) => m.IntercambioActivos,
      ),
  },
  {
    path: "usuario/intercambio/pendiente/:id",
    title: "Solicitud pendiente · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"] },
    loadComponent: () =>
      import("./paginas/intercambio/pendiente/intercambio-pendiente").then(
        (m) => m.IntercambioPendiente,
      ),
  },

  {
    path: "juego/ia",
    title: "Partida contra el bot · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"], modo: "ia" },
    loadComponent: () =>
      import("@paginas/partida/partida").then((m) => m.Partida),
  },
  {
    path: "juego/jugador",
    title: "Partida contra jugador · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Usuario"], modo: "pvp" },
    loadComponent: () =>
      import("@paginas/partida-jugador/partida-jugador").then(
        (m) => m.PartidaJugador,
      ),
  },

  {
    path: "empleado",
    title: "Canje de cupones · Falta Una",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Empleado"] },
    loadComponent: () =>
      import("@paginas/empleado-dashboard/empleado-dashboard").then(
        (m) => m.EmpleadoDashboard,
      ),
  },

  {
    path: "empresa",
    loadComponent: () =>
      import("@paginas/empresa-layout/empresa-layout").then(
        (m) => m.EmpresaLayout,
      ),
    children: [
      {
        path: "",
        pathMatch: "full",
        canActivate: [empresaSinAltaGuard],
        title: "Elegí tu plan · Falta Una",
        loadComponent: () =>
          import("@paginas/empresa-planes/empresa-planes").then(
            (m) => m.EmpresaPlanes,
          ),
      },
      {
        path: "album/pago/:resultado",
        title: "Estado del pago · Falta Una",
        loadComponent: () =>
          import("@paginas/empresa-pago-resultado/empresa-pago-resultado").then(
            (m) => m.EmpresaPagoResultado,
          ),
      },
      {
        path: "album/pago",
        pathMatch: "full",
        redirectTo: "album/pago/pendiente",
      },
      {
        // Pasos 2 a 4 (marca, álbum y vista previa): solo con un plan elegido (planElegidoGuard).
        // El pago es el paso 5: sale del botón "Finalizar" de la vista previa y vuelve a album/pago/:resultado.
        path: "album/crear",
        canActivate: [planElegidoGuard],
        children: [
          { path: "", pathMatch: "full", redirectTo: "marca" },
          {
            path: "marca",
            title: "Tu marca · Falta Una",
            loadComponent: () =>
              import("@paginas/empresa-album-marca/empresa-album-marca").then(
                (m) => m.EmpresaAlbumMarca,
              ),
          },
          {
            path: "album",
            title: "Tu primer álbum · Falta Una",
            loadComponent: () =>
              import("@paginas/empresa-album-cartas/empresa-album-cartas").then(
                (m) => m.EmpresaAlbumCartas,
              ),
          },
          {
            path: "vista-previa",
            title: "Visualización previa · Falta Una",
            loadComponent: () =>
              import("@paginas/empresa-album-previa/empresa-album-previa").then(
                (m) => m.EmpresaAlbumPrevia,
              ),
          },
          {
            path: "listo",
            title: "Álbum creado · Falta Una",
            loadComponent: () =>
              import("@paginas/empresa-album-exito/empresa-album-exito").then(
                (m) => m.EmpresaAlbumExito,
              ),
          },
        ],
      },
      {
        // Panel de empresa: shell con dock lateral y las vistas internas.
        // `/empresa/panel` redirige a Estadísticas para no romper enlaces viejos.
        // `empresaRegistradaGuard` impide entrar al dashboard sin haber terminado
        // el alta (el logo del navbar apunta acá desde cualquier paso del flujo).
        path: "panel",
        canActivate: [empresaRegistradaGuard],
        title: "Panel de empresa · Falta Una",
        loadComponent: () =>
          import("@paginas/empresa-panel/empresa-panel").then(
            (m) => m.EmpresaPanel,
          ),
        children: [
          { path: "", pathMatch: "full", redirectTo: "estadisticas" },
          {
            path: "estadisticas",
            title: "Estadísticas · Falta Una",
            loadComponent: () =>
              import("@paginas/empresa-estadisticas/empresa-estadisticas").then(
                (m) => m.EmpresaEstadisticas,
              ),
          },
          {
            path: "albumes",
            title: "Álbumes · Falta Una",
            loadComponent: () =>
              import("@paginas/empresa-albumes/empresa-albumes").then(
                (m) => m.EmpresaAlbumes,
              ),
          },
          {
            path: "empleados",
            title: "Empleados · Falta Una",
            loadComponent: () =>
              import("@paginas/empresa-empleados/empresa-empleados").then(
                (m) => m.EmpresaEmpleados,
              ),
          },
        ],
      },
    ],
  },

  {
    path: "admin",
    canActivate: [rolGuard],
    data: { rolesPermitidos: ["Admin"] },
    loadComponent: () =>
      import("@paginas/admin-dashboard/admin-dashboard").then(
        (m) => m.AdminDashboard,
      ),
  },

  ...rutasDev,
  { path: "**", redirectTo: "login" },

  {
    path: "componentes",
    title: "Galería de componentes · Falta Una",
    loadComponent: () =>
      import("@paginas/galeria-componentes/galeria-componentes").then(
        (m) => m.GaleriaComponentes,
      ),
  },

  {
    path: "expo-admin",
    loadComponent: () =>
      import("./paginas/expo/expo-admin").then((m) => m.ExpoAdmin),
  },

  { path: "**", redirectTo: "login" },
];
