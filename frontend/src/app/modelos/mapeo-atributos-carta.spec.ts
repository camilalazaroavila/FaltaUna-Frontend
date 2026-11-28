import { TestBed } from '@angular/core/testing';
import { CartaComponent } from '@compartidos/componentes/cartas/carta/carta';
import { CartaPopupComponent } from '@compartidos/componentes/cartas/carta-popup/carta-popup';
import { cartaAlbumACarta, type CartaAlbum } from './album-jugador.model';
import { mapearCartaMazo } from '@servicios/baraja.service';
import type { Carta } from './carta.model';
import type { MazoCartaApi } from './mazo.model';

describe('Regla de atributos de cartas: Costo (Izquierda / Amarillo) y Poder (Derecha / Verde)', () => {
  const cartaPrueba: Carta = {
    id: 'c-test-costo-poder',
    nombre: 'Existo y Alcanza',
    imagenUrl: '',
    rareza: 'legendaria',
    categoria: 'tecnologia',
    atributoIzquierdo: 6, // Costo
    atributoDerecho: 7, // Poder
    obtenida: true,
  };

  it('cartaAlbumACarta (vista de álbum): mapea costeTicket a la izquierda (6) y poder a la derecha (7)', () => {
    const cartaAlbum: CartaAlbum = {
      id: '227',
      nombre: 'Existo y Alcanza',
      imagenUrl: '',
      rareza: 'legendaria',
      categoria: 'tecnologia',
      poder: 7,
      costeTicket: 6,
      costoCupon: 6,
      cantidad: 1,
      obtenida: true,
      favorita: false,
    };

    const resultado = cartaAlbumACarta(cartaAlbum);

    expect(resultado.atributoIzquierdo).toBe(6);
    expect(resultado.atributoDerecho).toBe(7);
  });

  it('mapearCartaMazo (vista de mazos y mi baraja): mapea costeTicket a la izquierda (6) y poder a la derecha (7)', () => {
    const cartaMazo: MazoCartaApi = {
      cartaId: 227,
      nombre: 'Existo y Alcanza',
      poder: 7,
      costeTicket: 6,
      rarezaId: 4,
      rareza: 'legendaria',
      rarezaOrden: 4,
      imagenUrl: null,
      categoriaId: 7,
      categoria: 'tecnologia',
    };

    const resultado = mapearCartaMazo(cartaMazo);

    expect(resultado.atributoIzquierdo).toBe(6);
    expect(resultado.atributoDerecho).toBe(7);
  });

  it('CartaComponent: renderiza 6 en el cuadrado izquierdo (costo) y 7 en el derecho (poder)', () => {
    const fixture = TestBed.createComponent(CartaComponent);
    fixture.componentRef.setInput('carta', cartaPrueba);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const numIzq = root.querySelector('.carta__numero--izq')?.textContent?.trim();
    const numDer = root.querySelector('.carta__numero--der')?.textContent?.trim();

    expect(numIzq).toBe('6');
    expect(numDer).toBe('7');
    expect(root.getAttribute('aria-label')).toContain('costo 6, poder 7');
  });

  it('CartaPopupComponent: describe "Cuesta 6 y suma 7"', () => {
    const fixture = TestBed.createComponent(CartaPopupComponent);
    fixture.componentRef.setInput('carta', cartaPrueba);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const descripcion = root.textContent;

    expect(descripcion).toContain('Cuesta 6 y suma 7');
  });
});
