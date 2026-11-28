import type { CategoriaCarta } from '@modelos/carta.model';
import { CATEGORIA_POR_DEFECTO, categoriaCartaDesdeNombre } from '@modelos/carta.model';

/** URL base de Cloudinary con transformaciones optimizadas para las 24 cartas de Falta Una (Jaime). */
export const BASE_URL_CARTAS_FALTA_UNA =
  'https://res.cloudinary.com/w0uxy0vd/image/upload/f_auto,q_auto,w_600,c_limit/faltauna/cartas';

const urlFaltaUna = (slug: string) => `${BASE_URL_CARTAS_FALTA_UNA}/${slug}`;

/** Diccionario de URLs activas de Cloudinary por nombre normalizado de carta (fallback). */
export const FOTOS_CARTAS_CATALOGO: Readonly<Record<string, string>> = {
  'aura aviator': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792782661/AURA_Aviator_Anteojos_de_Sol.jpg',
  'aura beats': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792783806/AURA_Beats_Auriculares_Inal%C3%A1mbricos.jpg',
  'aura cap': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789553/AURA_Cap_Gorra_Urbana.jpg',
  'aura chrono stealth': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789556/AURA_Chrono_Stealth_Reloj_de_Pulsera_Deportivo.jpg',
  'aura gold bottle': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789559/AURA_Gold_Bottle_Botella_T%C3%A9rmica.jpg',
  'aura gold varsity': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789562/AURA_Gold_Varsity_Buzo_con_Capucha.jpg',
  'aura leather jacket': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789564/AURA_Leather_Jacket_Campera_de_Cuero_Bomber.jpg',
  'aura parfum': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789567/AURA_Parfum_Fragrancia_de_Autor.jpg',
  'aura premium wallet': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789570/AURA_Premium_Wallet_Billetera_de_Cuero.jpg',
  'aura urban pack': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789573/AURA_Urban_Pack_Mochila_de_Uso_Diario.jpg',
  'aura weekender': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789575/AURA_Weekender_Bolso_de_Viaje.jpg',
  'golden run': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792789758/Golden_Run_Zapatillas_UrbanasDeportivas.jpg',
  'harmony sound headphones': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794159/Harmony_Sound_Headphones.jpg',
  'harmony sound studio monitors': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794041/Harmony_Sound_Studio_Monitors.jpg',
  'harmony sound audio interface': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794138/Harmony_Sound_Audio_Interface.jpg',
  'harmony sound condenser mic': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794142/Harmony_Sound_Condenser_Mic.jpg',
  'harmony sound headphone amp': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794152/Harmony_Sound_Headphone_Amp.jpg',
  'harmony sound pro mic': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794038/Harmony_Sound_Pro_Mic.jpg',
  'harmony sound electric guitar': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794149/Harmony_Sound_Electric_Guitar.jpg',
  'harmony sound synthesizer': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794132/Harmony_Sound_Synthesizer.jpg',
  'echoes of nova (album)': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794156/Harmony_Sound_Official_Te.jpg',
  'harmony sound official tee': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794356/Harmony_Sound_Official_Tee.jpg',
  'harmony sound dj controller': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792794298/Harmony_Sound_DJ_Controller.jpg',
  'tarta blanca de rosas florales': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771233/TARTA_BLANCA_DE_ROSAS_FLORALES.jpg',
  'eclair clasico de chocolate fino': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771229/%C3%89CLAIR_CL%C3%81SICO_DE_CHOCOLATE_FINO.jpg',
  'milhojas de caramelo y chocolate': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771230/MILHOJAS_DE_CARAMELO_Y_CHOCOLATE.jpg',
  'saint honore artesanal': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771233/SAINT_HONOR%C3%89_ARTESANAL.jpg',
  'domo glace de frambuesa': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771223/DOMO_GLACE_DE_FRAMBUESA.jpg',
  'macaron imperial de frambuesa': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771226/MACARON_IMPERIAL_DE_FRAMBUESA.jpg',
  'tarta soleil de citricos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771233/TARTA_SOLEIL_DE_C%C3%8DTRICOS.jpg',
  'opera royale de chocolate': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771230/%C3%93PERA_ROYALE_DE_CHOCOLATE.jpg',
  'petit gateau espejo dorado': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771231/PETIT_G%C3%82TEAU_ESPEJO_DORADO.jpg',
  'paris-brest praline': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771231/PARIS-BREST_PRALIN%C3%89.jpg',
  'tartaleta jardin de frutos rojos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771235/TARTALETA_JARD%C3%8DN_DE_FRUTOS_ROJOS.jpg',
  'croquembouche imperial de caramelo': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792771223/CROQUEMBOUCHE_IMPERIAL_DE_CARAMELO.jpg',
  'vino tinto reserva': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857410/Vino_Tinto_Reserva.jpg',
  'espumante brut nature': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857407/Espumante_Brut_Nature.jpg',
  'aceite de oliva virgen extra': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857397/Aceite_de_Oliva_Virgen_Extra.jpg',
  'queso brie artesanal': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857409/Queso_Brie_Artesanal.jpg',
  'jamon crudo serrano': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857407/Jam%C3%B3n_Crudo_Serrano.jpg',
  'pan de masa madre': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857409/Pan_de_Masa_Madre.jpg',
  'frutos secos seleccionados': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857407/Frutos_Secos_Seleccionados.jpg',
  'miel pura de panal': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857409/Miel_Pura_de_Panal.jpg',
  'trufas de chocolate amargo': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857410/Trufas_de_Chocolate_Amargo.jpg',
  'aceto balsamico anejo': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857406/Aceto_Bals%C3%A1mico_A%C3%B1ejo.jpg',
  'pate de foie artesanal': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857409/Pat%C3%A9_de_Foie_Artesanal.jpg',
  'conserva de tomates secos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792857406/Conserva_de_Tomates_Secos.jpg',
  'laptop': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856256/Laptop_Ultrabook.jpg',
  'telefono inteligente': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856262/Tel%C3%A9fono_Inteligente.jpg',
  'reloj inteligente': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856260/Reloj_Inteligente.jpg',
  'auriculares inalambricos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856241/Auriculares_Inal%C3%A1mbricos.jpg',
  'tableta grafica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856260/Tableta_Gr%C3%A1fica.jpg',
  'camara fotografica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856254/C%C3%A1mara_Fotogr%C3%A1fica.jpg',
  'altavoz bluetooth': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856205/Altavoz_Bluetooth.jpg',
  'teclado mecanico': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856261/Teclado_Mec%C3%A1nico.jpg',
  'raton inalambrico': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856259/Rat%C3%B3n_Inal%C3%A1mbrico.jpg',
  'monitor curvo': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856259/Monitor_Curvo.jpg',
  'unidad ssd externa': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856262/Unidad_SSD_Externa.jpg',
  'bateria portatil': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792856248/Bater%C3%ADa_Port%C3%A1til.jpg',
  'perfume': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792862467/Perfume.jpg',
  // Aerox
  'aerox': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294452/Aerox_Hub_Mini.jpg',
  'aerox cast 4k': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294420/Aerox_Cast_4K.jpg',
  'timbre aerox bell': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294426/Timbre_Aerox_Bell.jpg',
  'aerox cam indoor': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294417/Aerox_Cam_Indoor.jpg',
  'pack aerox smart home': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294422/Pack_Aerox_Smart_Home.jpg',
  'aerox display hub': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294436/Aerox_Display_Hub.jpg',
  'aerox pods pro': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294462/Aerox_Pods_Pro.jpg',
  'aeroxbook air': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294450/AeroxBook_Air.jpg',
  'aerox watch s3': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294430/Aerox_Watch_S3.jpg',
  'aerox tab pro': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294446/Aerox_Tab_Pro.jpg',
  'aerox phone 1': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294468/Aerox_Phone_1.jpg',
  'aerox phone x': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294458/Aerox_Phone_X.jpg',
  // Streamia
  'pochoclo box XXL': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294709/Pochoclo_Box_XXL.jpg',
  'pochoclo box xxl': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294709/Pochoclo_Box_XXL.jpg',
  'claqueta de rodaje': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294689/Claqueta_de_Rodaje.jpg',
  'ticket dorado premiere': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294725/Ticket_Dorado_Premiere.jpg',
  'lentes 3d cinema': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294698/Lentes_3D_Cinema.jpg',
  'control streamia voice': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294695/Control_Streamia_Voice.jpg',
  'sillon recliner vip': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294717/Sill%C3%B3n_Recliner_VIP.jpg',
  'barra de sonido dolby': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294685/Barra_de_Sonido_Dolby.jpg',
  'proyector laser 4k': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294712/Proyector_L%C3%A1ser_4K.jpg',
  'pantalla oled 77"': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294704/Pantalla_OLED_77_.jpg',
  'camara cinema 8k': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294692/C%C3%A1mara_Cinema_8K.jpg',
  'trofeo gran gala': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294728/Trofeo_Gran_Gala.jpg',
  'home theater master': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294701/Home_Theater_Master.jpg',
  // Kronos
  'kronos diver 200m': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294626/Kronos_Diver_200M.jpg',
  'kronos field titanium': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294629/Kronos_Field_Titanium.jpg',
  'kronos dress rose gold': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294632/Kronos_Dress_Rose_Gold.jpg',
  'kronos racing tachymeter': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294661/Kronos_Racing_Tachymeter.jpg',
  'kronos gmt dual time': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294654/Kronos_GMT_Dual_Time.jpg',
  'kronos minimal mesh': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294649/Kronos_Minimal_Mesh.jpg',
  'kronos aviation pilot': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294658/Kronos_Aviation_Pilot.jpg',
  'kronos moonphase classic': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294670/Kronos_Moonphase_Classic.jpg',
  'kronos skeleton automatic': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294664/Kronos_Skeleton_Automatic.jpg',
  'kronos chrono digital retro': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294673/Kronos_Chrono_Digital_Retro.jpg',
  'kronos pocket heritage': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294651/Kronos_Pocket_Heritage.jpg',
  'kronos tourbillon imperial': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294667/Kronos_Tourbillon_Imperial.jpg',
  // Burger Bust
  'grand bust triple': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294518/Grand_Bust_Triple.jpg',
  'royal bacon melt': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294534/Royal_Bacon_Melt.jpg',
  'papas bust cheddar': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294531/Papas_Bust_Cheddar.jpg',
  'bust nuggets x10': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294520/Bust_Nuggets_x10.jpg',
  'cono vainilla swirl': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294523/Cono_Vainilla_Swirl.jpg',
  'bust sundae chocolate': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294509/Bust_Sundae_Chocolate.jpg',
  'crispy chicken burger': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294512/Crispy_Chicken_Burger.jpg',
  'aros de cebolla': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294529/Aros_de_Cebolla.jpg',
  'bust kids box': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294538/Bust_Kids_Box.jpg',
  'bust shake frutilla': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294506/Bust_Shake_Frutilla.jpg',
  'doble cuarto bust': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294515/Doble_Cuarto_Bust.jpg',
  'bust apple pie': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793294526/Bust_Apple_Pie.jpg',
  'serum facial': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886042/S%C3%A9rum_Facial.jpg',
  'labial': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886010/Labial.jpg',
  'paleta de sombras': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886037/Paleta_de_Sombras.jpg',
  'mascara de pestanas': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886034/M%C3%A1scara_de_Pesta%C3%B1as.jpg',
  'crema hidratante': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886058/Crema_Hidratante.jpg',
  'esmalte de unas': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886061/Esmalte_de_U%C3%B1as.jpg',
  'agua micelar': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886046/Agua_Micelar.jpg',
  'brocha de maquillaje': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886049/Brocha_de_Maquillaje.jpg',
  'crema de manos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886055/Crema_de_Manos.jpg',
  'exfoliante corporal': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886065/Exfoliante_Corporal.jpg',
  'polvo rubor & iluminador': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886039/Polvo_Rubor_Iluminador.jpg',
  'bruma facial': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792886052/Bruma_Facial.jpg',
  'jarron de ceramica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944224/Jarr%C3%B3n_de_Cer%C3%A1mica.jpg',
  'almohadon bordado': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944225/Almohad%C3%B3n_Bordado.jpg',
  'vela aromatica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944225/Vela_Arom%C3%A1tica.jpg',
  'espejo de pared': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944226/Espejo_de_Pared.jpg',
  'lampara de mesa': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944227/L%C3%A1mpara_de_Mesa.jpg',
  'manta de sofa': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944227/Manta_de_Sof%C3%A1.jpg',
  'maceta de ceramica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944221/Maceta_de_Cer%C3%A1mica.jpg',
  'cuadro decorativo': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944222/Cuadro_Decorativo.jpg',
  'reloj de pared': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944222/Reloj_de_Pared.jpg',
  'bandeja de madera': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944222/Bandeja_de_Madera.jpg',
  'portarretratos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944223/Portarretratos.jpg',
  'canasto tejido': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1792944224/Canasto_Tejido.jpg',
  'gel limpiador facial': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057246/Gel_Limpiador_Facial.jpg',
  'oleo nutritivo para barba': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057247/%C3%93leo_Nutritivo_para_Barba.jpg',
  'balsamo after-shave': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057244/B%C3%A1lsamo_After-Shave.jpg',
  'crema exfoliante facial': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057246/Crema_Exfoliante_Facial.jpg',
  'cera mate para cabello': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057245/Cera_Mate_para_Cabello.jpg',
  'suero contorno de ojos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057248/Suero_Contorno_de_Ojos.jpg',
  'mascarilla negra detox': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057247/Mascarilla_Negra_Detox.jpg',
  'protector solar matificante': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057247/Protector_Solar_Matificante.jpg',
  'champu fortalecedor': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057245/Champ%C3%BA_Fortalecedor.jpg',
  'desodorante mineral': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057246/Desodorante_Mineral.jpg',
  'tonico revitalizante': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057248/T%C3%B3nico_Revitalizante.jpg',
  'balsamo labial reparador': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793057245/B%C3%A1lsamo_Labial_Reparador.jpg',
  'cafe en grano': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070225/Caf%C3%A9_en_Grano.jpg',
  'frasco de mermelada': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070277/Frasco_de_Mermelada.jpg',
  'taza de ceramica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070284/Taza_de_Cer%C3%A1mica.jpg',
  'aceite de oliva': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070286/Aceite_de_Oliva.jpg',
  'caja de tes en hebras': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070226/Caja_de_T%C3%A9s_en_Hebras.jpg',
  'delantal de barista': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070228/Delantal_de_Barista.jpg',
  'frasco de miel organica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070279/Frasco_de_Miel_Org%C3%A1nica.jpg',
  'frasco de chocolate': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070223/Bote_de_Chocolate.jpg',
  'tabla de madera': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070282/Tabla_de_Madera.jpg',
  'bolsa de granola': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070204/Bolsa_de_Granola.jpg',
  'frasco de dulce de leche': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070275/Frasco_de_Dulce_de_Leche.jpg',
  'prensa francesa': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793070280/Prensa_Francesa.jpg',
  'tuxedo azul oxford': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111251/Tuxedo_Azul_Oxford.jpg',
  'camisa plisada': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111253/Camisa_Plisada.jpg',
  'pantalon sastrero': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111250/Pantal%C3%B3n_Sastrero.jpg',
  'zapatos oxford de gala': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111252/Zapatos_Oxford_de_Gala.jpg',
  'mono de seda jacquard': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111249/Mo%C3%B1o_de_Seda_Jacquard.jpg',
  'chaleco sastrero': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111247/Chaleco_Sastrero.jpg',
  'abrigo de gala': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111252/Abrigo_de_Gala.jpg',
  'cinturon de etiqueta': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111248/Cintur%C3%B3n_de_Etiqueta.jpg',
  'gemelos de gala': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111248/Gemelos_de_Gala.jpg',
  'tiradores sastreros': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111251/Tiradores_Sastreros.jpg',
  'panuelo de bolsillo': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111250/Pa%C3%B1uelo_de_Bolsillo.jpg',
  'guantes de gala': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793111249/Guantes_de_Gala.jpg',
  'juego de estrategia': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793113640/Juego_de_Estrategia.jpg',
  'mazo de cartas tcg': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793113597/Mazo_de_Cartas_TCG.jpg',
  'kit de magia': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793113748/Kit_de_Magia.jpg',
  'lanzador de dardos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793113749/Lanzador_de_Dardos.jpg',
  'juego de trivia': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793113678/Juego_de_Trivia.jpg',
  'rompecabezas 1000 piezas': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112106/Rompecabezas_1000_Piezas.jpg',
  'consola retro portatil': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112107/Consola_Retro_Portatil.jpg',
  'proyector mini cine': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112108/Proyector_Mini_Cine.jpg',
  'set de karaoke': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112109/Set_de_Karaoke.jpg',
  'manual de rol y dados': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112110/Manual_de_Rol_y_Dados.jpg',
  'maletin de fichas': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112111/Maletin_de_Fichas.jpg',
  'set de malabares': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112112/Set_de_Malabares.jpg',
  'jarron de vidrio soplado': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124397/Jarr%C3%B3n_de_Vidrio_Soplado.jpg',
  'almohadon de terciopelo': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124396/Almohad%C3%B3n_de_Terciopelo.jpg',
  'portavelas cilindrico': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124399/Portavelas_Cil%C3%ADndrico.jpg',
  'manta de lana tejida': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124398/Manta_de_Lana_Tejida.jpg',
  'reloj de mesa moderno': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124400/Reloj_de_Mesa_Moderno.jpg',
  'cuadro abstracto enmarcado': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124397/Cuadro_Abstracto_Enmarcado.jpg',
  'alfombra geometrica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124395/Alfombra_Geom%C3%A9trica.jpg',
  'plato mural ceramico': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124399/Plato_Mural_Cer%C3%A1mico.jpg',
  'bandeja con base de resina': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124396/Bandeja_con_Base_de_Resina.jpg',
  'escultura colgante movil': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793112110/Escultura_Colgante_Movil.jpg',
  'set de posavasos de cristal': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124400/Set_de_Posavasos_de_Cristal.jpg',
  'lampara de mesa esferica': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793124398/L%C3%A1mpara_de_Mesa_Esf%C3%A9rica.jpg',
  'auriculares de estudio': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039449/Auriculares_de_Estudio.jpg',
  'microfono de condensador': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039450/Micr%C3%B3fono_de_Condensador.jpg',
  'interfaz de audio usb': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039451/Interfaz_de_Audio_USB.jpg',
  'controlador midi pad': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039451/Controlador_MIDI_Pad.jpg',
  'amplificador de guitarra': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039452/Amplificador_de_Guitarra.jpg',
  'guitarra electrica solid body': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039452/Guitarra_El%C3%A9ctrica_Solid_Body.jpg',
  'auriculares in-ear inalambricos': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039453/Auriculares_In-Ear_Inal%C3%A1mbricos.jpg',
  'funda de guitarra acolchada': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039453/Funda_de_Guitarra_Acolchada.jpg',
  'atril plegable para partituras': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039454/Atril_Plegable.jpg',
  'pedal de efectos overdrive': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039455/Pedal_de_Efectos_Overdrive.jpg',
  'afinador y metronomo digital': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039455/Afinador_y_Metr%C3%B3nomo_Digital.jpg',
  'baquetas de bateria 5a': 'https://res.cloudinary.com/w0uxy0vd/image/upload/v1793039456/Baquetas_de_Bater%C3%ADa_5A.jpg',
  // Falta Una (Jaime) - URLs construidas desde BASE_URL_CARTAS_FALTA_UNA
  'amor al mazo': urlFaltaUna('amor-al-mazo'),
  'plata y verguenza': urlFaltaUna('plata-y-verguenza'),
  'plata y vergüenza': urlFaltaUna('plata-y-verguenza'),
  'te de burbujas': urlFaltaUna('te-de-burbujas'),
  'té de burbujas': urlFaltaUna('te-de-burbujas'),
  '5 minutos mas': urlFaltaUna('5-minutos-mas'),
  '5 minutos más': urlFaltaUna('5-minutos-mas'),
  'disciplina gym': urlFaltaUna('disciplina-gym'),
  'buscando wi-fi': urlFaltaUna('buscando-wi-fi'),
  're piolita': urlFaltaUna('re-piolita'),
  'buenos dias': urlFaltaUna('buenos-dias'),
  'buenos días': urlFaltaUna('buenos-dias'),
  'fan de los sobres': urlFaltaUna('fan-de-los-sobres'),
  'ojo de coleccionista': urlFaltaUna('ojo-de-coleccionista'),
  'jaime banana': urlFaltaUna('jaime-banana'),
  'existo y alcanza': urlFaltaUna('existo-y-alcanza'),
  'manana otro dia': urlFaltaUna('manana-otro-dia'),
  'mañana otro día': urlFaltaUna('manana-otro-dia'),
  'modo dev': urlFaltaUna('modo-dev'),
  'nao nao': urlFaltaUna('nao-nao'),
  'soy unico': urlFaltaUna('soy-unico'),
  'soy único': urlFaltaUna('soy-unico'),
  'six de mi seven': urlFaltaUna('six-de-mi-seven'),
  'skibidi no': urlFaltaUna('skibidi-no'),
  'somos falta': urlFaltaUna('somos-falta'),
  'en mi cabeza': urlFaltaUna('en-mi-cabeza'),
  'bajon hamburguesa': urlFaltaUna('bajon-hamburguesa'),
  'bajón hamburguesa': urlFaltaUna('bajon-hamburguesa'),
  'papas fritas': urlFaltaUna('papas-fritas'),
  'zapas facheras': urlFaltaUna('zapas-facheras'),
  'jaime gamer': urlFaltaUna('jaime-gamer'),
};

/** Marcas eliminadas del catálogo que no deben exponer cartas ni sobres. */
export const MARCAS_ELIMINADAS: ReadonlySet<string> = new Set([
  'mcdonalds',
  'mcdonald\'s',
  'google',
  'netflix',
]);

/**
 * Nombres normalizados de cartas pertenecientes a marcas eliminadas del
 * catálogo de la base de datos (McDonald's, Google, Netflix y seeds previos)
 * que pueden haber quedado huérfanas en `usuariocarta` o `carta` en cuentas
 * de desarrollo.
 */
export const CARTAS_MARCAS_ELIMINADAS: ReadonlySet<string> = new Set([
  // McDonald's
  'pure de frutas',
  'super cono',
  'chocolatada croccantella',
  'cappuccino bombon espresso',
  'hamburguesa con queso',
  'mcflurry oreo',
  'ensalada caesar con pollo crispy',
  'pileta de cheddar',
  'sandwich lomo napolitano',
  'big mac',
  'grand tasty turbo bacon triple',
  'mcdonald\'s obelisco',
  'mcnuggets',
  'mcflurry',
  // Google
  'google home mini',
  'chromecast 4',
  'timbre google nest',
  'google nest cam',
  'pack google home',
  'google home hub',
  'pixel buds pro',
  'chromebook',
  'pixel watch 3',
  'google pixel tablet',
  'pixel 1',
  'pixel 11',
  // Netflix
  'monsters',
  'don\'t look up',
  'division palermo',
  'bojack horseman',
  'black mirror',
  'dark',
  'la casa de papel',
  'la sociedad de la nieve',
  'one piece',
  'el eternauta',
  'stranger things',
  'el juego del calamar',
  // Seeds iniciales dados de baja (02_colecciones_y_cartas.sql)
  'whopper',
  'chicken fries',
  'frosty',
  'baconator',
  'medusa jacket',
]);

/** Objeto con metadatos opcionales de marca/colección para validar si una carta quedó huérfana. */
export interface CartaValidableMarca {
  readonly nombre?: string | null;
  readonly marca?: string | null;
  readonly marcaNombre?: string | null;
  readonly marcaId?: number | null;
  readonly coleccionId?: number | null;
  readonly coleccionActiva?: boolean | null;
}

function normalizarTextoCatalogo(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/** Devuelve la URL de imagen del catálogo activo para una carta según su nombre. */
export function obtenerImagenCatalogo(nombreCarta?: string | null): string {
  if (!nombreCarta) return '';
  const clave = normalizarTextoCatalogo(nombreCarta);
  return FOTOS_CARTAS_CATALOGO[clave] ?? '';
}

/** Indica si un nombre de marca corresponde a una marca eliminada de la base de datos. */
export function esMarcaEliminada(nombreMarca?: string | null): boolean {
  if (!nombreMarca) return false;
  const normalizada = normalizarTextoCatalogo(nombreMarca);
  return MARCAS_ELIMINADAS.has(normalizada);
}

/**
 * Determina si una carta carece de marca/colección activa o pertenece a una
 * marca eliminada de la base de datos, para mantener coherencia entre
 * "Mis cartas", "Álbumes" y la apertura de sobres.
 */
export function esCartaSinMarca(carta: CartaValidableMarca | null | undefined): boolean {
  if (!carta || typeof carta.nombre !== 'string') {
    return true;
  }

  const nombreNormalizado = normalizarTextoCatalogo(carta.nombre);
  if (!nombreNormalizado) {
    return true;
  }

  if (CARTAS_MARCAS_ELIMINADAS.has(nombreNormalizado)) {
    return true;
  }

  if ('coleccionActiva' in carta && carta.coleccionActiva === false) {
    return true;
  }

  if (
    'coleccionId' in carta &&
    carta.coleccionId !== undefined &&
    (carta.coleccionId === null || carta.coleccionId <= 0)
  ) {
    return true;
  }

  if (
    'marcaId' in carta &&
    carta.marcaId !== undefined &&
    (carta.marcaId === null || carta.marcaId <= 0)
  ) {
    return true;
  }

  if ('marcaNombre' in carta && carta.marcaNombre !== undefined) {
    if (carta.marcaNombre === null || !carta.marcaNombre.trim()) {
      return true;
    }
    if (esMarcaEliminada(carta.marcaNombre)) {
      return true;
    }
  }

  if (
    'marca' in carta &&
    carta.marca !== undefined &&
    (carta.marca === null || !carta.marca.trim())
  ) {
    return true;
  }

  return false;
}

export const CATEGORIAS_CARTAS_CATALOGO: Readonly<Record<string, CategoriaCarta>> = {
  'aura aviator': 'indumentaria',
  'aura beats': 'indumentaria',
  'aura cap': 'indumentaria',
  'aura chrono stealth': 'indumentaria',
  'aura gold bottle': 'indumentaria',
  'aura gold varsity': 'indumentaria',
  'aura leather jacket': 'indumentaria',
  'aura parfum': 'indumentaria',
  'aura premium wallet': 'indumentaria',
  'aura urban pack': 'indumentaria',
  'aura weekender': 'indumentaria',
  'golden run': 'indumentaria',
  'harmony sound headphones': 'musica',
  'harmony sound studio monitors': 'musica',
  'harmony sound audio interface': 'musica',
  'harmony sound condenser mic': 'musica',
  'harmony sound headphone amp': 'musica',
  'harmony sound pro mic': 'musica',
  'harmony sound electric guitar': 'musica',
  'harmony sound synthesizer': 'musica',
  'echoes of nova (album)': 'musica',
  'harmony sound official tee': 'musica',
  'harmony sound dj controller': 'musica',
  'tarta blanca de rosas florales': 'gastronomia',
  'eclair clasico de chocolate fino': 'gastronomia',
  'milhojas de caramelo y chocolate': 'gastronomia',
  'saint honore artesanal': 'gastronomia',
  'domo glace de frambuesa': 'gastronomia',
  'pavlova tropical de frutos rojos': 'gastronomia',
  'paris-brest de avellanas': 'gastronomia',
  'brioche suisse especial': 'gastronomia',
  'profiterol supreme de cafe': 'gastronomia',
  'royal de chocolate y rosa': 'gastronomia',
  'tarta mousse frutos del bosque': 'gastronomia',
  'croquembouche imperial de caramelo': 'gastronomia',
  'lata coleccionable detras de camara': 'entretenimiento',
  'taza de cafe': 'entretenimiento',
  'steelbook blu-ray edicion coleccionista': 'entretenimiento',
  'gorra de alta calidad': 'entretenimiento',
  'libreta de cuero premium': 'entretenimiento',
  'memoria usb-c': 'entretenimiento',
  'set de pines esmaltados': 'entretenimiento',
  'coleccion de relojes cine-time': 'entretenimiento',
  'bolso tote estampado': 'entretenimiento',
  'estatueta coleccionable con peso': 'entretenimiento',
  'cuaderno edicion estudio': 'entretenimiento',
  'trofeo premium de coleccionista': 'entretenimiento',
  'vortex arcade': 'tecnologia',
  'neon link': 'tecnologia',
  'vortex pod': 'tecnologia',
  'aether controller': 'tecnologia',
  'cyber spectra': 'tecnologia',
  'pulse charger': 'tecnologia',
  'quantum quest': 'tecnologia',
  'vortex prime': 'tecnologia',
  'echo soundbar': 'tecnologia',
  'luma mouse': 'tecnologia',
  'vortex wear': 'tecnologia',
  'chronos dial': 'tecnologia',
  'axis pure': 'decoracion',
  'axis core': 'decoracion',
  'axis kinetic': 'decoracion',
  'axis nova': 'decoracion',
  'axis aura': 'decoracion',
  'axis pulse': 'decoracion',
  'axis sync': 'decoracion',
  'axis tactic': 'decoracion',
  'axis orbit': 'decoracion',
  'axis rift': 'decoracion',
  'axis beam': 'decoracion',
  'axis align': 'decoracion',
  'serum facial': 'cosmeticos',
  'labial': 'cosmeticos',
  'paleta de sombras': 'cosmeticos',
  'mascara de pestanas': 'cosmeticos',
  'crema hidratante': 'cosmeticos',
  'esmalte de unas': 'cosmeticos',
  'agua micelar': 'cosmeticos',
  'brocha de maquillaje': 'cosmeticos',
  'crema de manos': 'cosmeticos',
  'exfoliante corporal': 'cosmeticos',
  'polvo rubor & iluminador': 'cosmeticos',
  'bruma facial': 'cosmeticos',
  'jarron de ceramica': 'decoracion',
  'almohadon bordado': 'decoracion',
  'vela aromatica': 'decoracion',
  'espejo de pared': 'decoracion',
  'lampara de mesa': 'decoracion',
  'manta de sofa': 'decoracion',
  'maceta de ceramica': 'decoracion',
  'cuadro decorativo': 'decoracion',
  'reloj de pared': 'decoracion',
  'bandeja de madera': 'decoracion',
  'portarretratos': 'decoracion',
  'canasto tejido': 'decoracion',
  'gel limpiador facial': 'cosmeticos',
  'oleo nutritivo para barba': 'cosmeticos',
  'balsamo after-shave': 'cosmeticos',
  'crema exfoliante facial': 'cosmeticos',
  'cera mate para cabello': 'cosmeticos',
  'suero contorno de ojos': 'cosmeticos',
  'mascarilla negra detox': 'cosmeticos',
  'protector solar matificante': 'cosmeticos',
  'champu fortalecedor': 'cosmeticos',
  'desodorante mineral': 'cosmeticos',
  'tonico revitalizante': 'cosmeticos',
  'balsamo labial reparador': 'cosmeticos',
  'cafe en grano': 'gastronomia',
  'frasco de mermelada': 'gastronomia',
  'taza de ceramica': 'gastronomia',
  'aceite de oliva': 'gastronomia',
  'caja de tes en hebras': 'gastronomia',
  'delantal de barista': 'gastronomia',
  'frasco de miel organica': 'gastronomia',
  'frasco de chocolate': 'gastronomia',
  'tabla de madera': 'gastronomia',
  'bolsa de granola': 'gastronomia',
  'frasco de dulce de leche': 'gastronomia',
  'prensa francesa': 'gastronomia',
  'tuxedo azul oxford': 'indumentaria',
  'camisa plisada': 'indumentaria',
  'pantalon sastrero': 'indumentaria',
  'zapatos oxford de gala': 'indumentaria',
  'mono de seda jacquard': 'indumentaria',
  'chaleco sastrero': 'indumentaria',
  'abrigo de gala': 'indumentaria',
  'cinturon de etiqueta': 'indumentaria',
  'gemelos de gala': 'indumentaria',
  'tiradores sastreros': 'indumentaria',
  'panuelo de bolsillo': 'indumentaria',
  'guantes de gala': 'indumentaria',
  'juego de estrategia': 'entretenimiento',
  'mazo de cartas tcg': 'entretenimiento',
  'kit de magia': 'entretenimiento',
  'lanzador de dardos': 'entretenimiento',
  'juego de trivia': 'entretenimiento',
  'rompecabezas 1000 piezas': 'entretenimiento',
  'consola retro portatil': 'entretenimiento',
  'proyector mini cine': 'entretenimiento',
  'set de karaoke': 'entretenimiento',
  'manual de rol y dados': 'entretenimiento',
  'maletin de fichas': 'entretenimiento',
  'set de malabares': 'entretenimiento',
  'jarron de vidrio soplado': 'decoracion',
  'almohadon de terciopelo': 'decoracion',
  'portavelas cilindrico': 'decoracion',
  'manta de lana tejida': 'decoracion',
  'reloj de mesa moderno': 'decoracion',
  'cuadro abstracto enmarcado': 'decoracion',
  'alfombra geometrica': 'decoracion',
  'plato mural ceramico': 'decoracion',
  'bandeja con base de resina': 'decoracion',
  'escultura colgante movil': 'decoracion',
  'set de posavasos de cristal': 'decoracion',
  'lampara de mesa esferica': 'decoracion',
  'auriculares de estudio': 'musica',
  'microfono de condensador': 'musica',
  'interfaz de audio usb': 'musica',
  'controlador midi pad': 'musica',
  'amplificador de guitarra': 'musica',
  'guitarra electrica solid body': 'musica',
  'auriculares in-ear inalambricos': 'musica',
  'funda de guitarra acolchada': 'musica',
  'atril plegable para partituras': 'musica',
  'pedal de efectos overdrive': 'musica',
  'afinador y metronomo digital': 'musica',
  'baquetas de bateria 5a': 'musica',
  'remera dry-fit': 'indumentaria',
  'short running 2 en 1': 'indumentaria',
  'zapatillas pro carbon': 'indumentaria',
  'rompevientos ultra pack': 'indumentaria',
  'calza de compresion': 'indumentaria',
  'gorra tecnica laser': 'indumentaria',
  'musculosa marathon': 'indumentaria',
  'medias de compresion': 'indumentaria',
  'munequera termica': 'indumentaria',
  'rinonera elastica slim': 'indumentaria',
  'buzo termico midlayer': 'indumentaria',
  'chaleco trail hidratacion': 'indumentaria',
  'cyberfall': 'entretenimiento',
  'sombras mansion': 'entretenimiento',
  'ultimo reino': 'entretenimiento',
  'codigo omega': 'entretenimiento',
  'ultima orbita': 'entretenimiento',
  'amores primavera': 'entretenimiento',
  'vuelo nocturno': 'entretenimiento',
  'enigma ancestros': 'entretenimiento',
  'bajo presion': 'entretenimiento',
  'la revuelta': 'entretenimiento',
  'pequenos gigantes': 'entretenimiento',
  'detras de la verdad': 'entretenimiento',
  'consola kronos nexus': 'tecnologia',
  'smart tv oled 4k': 'tecnologia',
  'auriculares anc silent': 'tecnologia',
  'camara mirrorless alpha-k': 'tecnologia',
  'barra de sonido atmos': 'tecnologia',
  'proyector compacto laser': 'tecnologia',
  'reproductor hi-res walk': 'tecnologia',
  'parlante party boost': 'tecnologia',
  'joystick inalambrico pro': 'tecnologia',
  'microfono stream-k': 'tecnologia',
  'smartphone kronos vision': 'tecnologia',
  'notebook kronos blade': 'tecnologia',
  'the big bust burger': 'gastronomia',
  'bust fries': 'gastronomia',
  'bust nuggets': 'gastronomia',
  'the mega bust combo': 'gastronomia',
  'bust cheese & bacon': 'gastronomia',
  'bust sundae chocolate': 'gastronomia',
  'crispy chicken burger': 'gastronomia',
  'aros de cebolla': 'gastronomia',
  'bust kids box': 'gastronomia',
  'bust shake frutilla': 'gastronomia',
  'doble cuarto bust': 'gastronomia',
  'bust apple pie': 'gastronomia',
  // Falta Una (Jaime)
  'amor al mazo': 'tecnologia',
  'plata y verguenza': 'tecnologia',
  'plata y vergüenza': 'tecnologia',
  'te de burbujas': 'tecnologia',
  'té de burbujas': 'tecnologia',
  '5 minutos mas': 'tecnologia',
  '5 minutos más': 'tecnologia',
  'disciplina gym': 'tecnologia',
  'buscando wi-fi': 'tecnologia',
  're piolita': 'tecnologia',
  'buenos dias': 'tecnologia',
  'buenos días': 'tecnologia',
  'fan de los sobres': 'tecnologia',
  'ojo de coleccionista': 'tecnologia',
  'jaime banana': 'tecnologia',
  'existo y alcanza': 'tecnologia',
  'manana otro dia': 'tecnologia',
  'mañana otro día': 'tecnologia',
  'modo dev': 'tecnologia',
  'nao nao': 'tecnologia',
  'soy unico': 'tecnologia',
  'soy único': 'tecnologia',
  'six de mi seven': 'tecnologia',
  'skibidi no': 'tecnologia',
  'somos falta': 'tecnologia',
  'en mi cabeza': 'tecnologia',
  'bajon hamburguesa': 'tecnologia',
  'bajón hamburguesa': 'tecnologia',
  'papas fritas': 'tecnologia',
  'zapas facheras': 'tecnologia',
  'jaime gamer': 'tecnologia',
};


/**
 * Resuelve la categoría de una carta garantizando que nunca quede erróneamente
 * como 'gastronomía' si pertenece a indumentaria, música, tecnología, etc.
 */
export function resolverCategoriaCarta(
  nombreCarta: string | null | undefined,
  categoriaBackend?: string | null | undefined,
): CategoriaCarta {
  if (categoriaBackend && typeof categoriaBackend === 'string' && categoriaBackend.trim()) {
    const mapeada = categoriaCartaDesdeNombre(categoriaBackend);
    const limpio = categoriaBackend.trim().toLowerCase();
    if (mapeada !== CATEGORIA_POR_DEFECTO || limpio.includes('gastro') || limpio.includes('comida')) {
      return mapeada;
    }
  }

  if (nombreCarta && typeof nombreCarta === 'string') {
    const clave = normalizarTextoCatalogo(nombreCarta);
    const cat = CATEGORIAS_CARTAS_CATALOGO[clave];
    if (cat) {
      return cat;
    }

    if (clave.startsWith('aura') || clave.includes('golden run') || clave.startsWith('kronos')) {
      return 'indumentaria';
    }
    if (clave.startsWith('harmony sound') || clave.includes('album') || clave.includes('audio') || clave.includes('sound')) {
      return 'musica';
    }
    if (clave.startsWith('vortex') || clave.startsWith('aerox') || clave.includes('cyber') || clave.includes('smart') || clave.includes('phone') || clave.includes('laptop')) {
      return 'tecnologia';
    }
    if (clave.startsWith('axis') || clave.startsWith('tierra warm') || clave.includes('deco')) {
      return 'decoracion';
    }
    if (clave.startsWith('cineverse') || clave.startsWith('streamia') || clave.includes('cinema') || clave.includes('film')) {
      return 'entretenimiento';
    }
    if (clave.includes('serum') || clave.includes('labial') || clave.includes('sombras') || clave.includes('pestanas') || clave.includes('crema') || clave.includes('maquillaje')) {
      return 'cosmeticos';
    }
    if (clave.includes('tarta') || clave.includes('chocolate') || clave.includes('eclair') || clave.includes('milhojas') || clave.includes('croquembouche') || clave.includes('paris-brest') || clave.includes('vino') || clave.includes('queso') || clave.includes('pan ')) {
      return 'gastronomia';
    }
  }

  return categoriaCartaDesdeNombre(categoriaBackend);
}
