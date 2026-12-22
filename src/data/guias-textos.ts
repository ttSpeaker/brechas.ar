import type { Dato } from './guias'

/** Título y texto. El texto admite enlaces como [texto](url). */
type Paso = [titulo: string, texto: string]

export interface Guia {
  titulo: string
  descripcion: string
  entrada: string[]
  ahora: Paso[]
  /** Qué hacer si alguien ya usó los datos. */
  usado: { titulo: string; pasos: Paso[] }
  /** Lo que no hace falta o no sirve. */
  innecesario: string[]
  fuentes: [string, string][]
}

/** Última vez que se contrastaron las guías con sus fuentes. */
export const revisionGuias = '2026-12-22'

const leyDatos = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/texact.htm'
const leyTarjetas =
  'https://servicios.infoleg.gob.ar/infolegInternet/anexos/55000-59999/55556/texact.htm'
const deudores = 'https://www.bcra.gob.ar/situacion-crediticia/'
const corregirDeuda = 'https://www.bcra.gob.ar/corregir-datos-desactualizados-en-la-central-de-deudores/'
const debitos = 'https://www.bcra.gob.ar/debito-directo/'
const reclamarFraude =
  'https://www.bcra.gob.ar/realizar-un-reclamo-ante-el-banco-central-por-fraude-o-estafa/'
const estafas = 'https://www.bcra.gob.ar/como-prevenir-estafas-virtuales/'
const denunciar = 'https://www.argentina.gob.ar/justicia/convosenlaweb/denuncia'
const ufeci = 'https://www.mpf.gob.ar/ufeci/'
const derechos = 'https://www.argentina.gob.ar/aaip/datospersonales/derechos'
const denunciarAaip =
  'https://www.argentina.gob.ar/servicio/denunciar-incumplimientos-de-la-ley-de-proteccion-de-datos-personales'

const pasoDenuncia: Paso = [
  'Hacé la denuncia',
  `Podés presentarla en una fiscalía o comisaría, o consultar a la [UFECI](${ufeci}), la unidad fiscal de ciberdelitos: denunciasufeci@mpf.gov.ar. Acá están [los organismos que la reciben](${denunciar}). Guardá una copia.`,
]
const pasoReclamoBcra: Paso = [
  'Reclamá ante el Banco Central si no lo resuelven',
  `Primero tenés que hacer el reclamo formal en la entidad y guardar el número. Si pasaron 10 días hábiles sin respuesta, o la respuesta no te sirve, el [trámite en el BCRA](${reclamarFraude}) es gratuito y se hace por internet.`,
]

export const guias: Record<Dato, Guia> = {
  dni: {
    titulo: 'Qué hago si se filtró mi DNI o pasaporte',
    descripcion:
      'Cómo saber si alguien sacó un préstamo con tu DNI: Central de Deudores del BCRA, informes de Veraz y Nosis, y qué hacer si ya usaron tu identidad.',
    entrada: [
      'Con tu nombre y tu número de DNI, alguien puede intentar sacar un préstamo, contratar una línea o abrir una cuenta en tu lugar. Si también se filtró la foto del documento, lo tiene más fácil.',
      'Tu número de DNI no cambia. Por eso lo más útil es controlar si alguien lo usa.',
    ],
    ahora: [
      [
        'Guardá el aviso de la empresa',
        'Fijate si habla solo del número o también de una copia del documento. Conservá el correo: te va a servir para demostrar de dónde salieron tus datos.',
      ],
      [
        'Consultá la Central de Deudores',
        `Muestra las deudas informadas a tu nombre por bancos, tarjetas y otros proveedores de crédito. Es una [consulta del Banco Central](${deudores}) y solo necesitás tu CUIT o CUIL. Se actualiza todos los meses, así que repetila más adelante.`,
      ],
      [
        'Pedí tu informe comercial',
        `[Veraz](https://www.soluciones.equifax.com.ar/) y [Nosis](https://www.nosis.com/es) guardan información crediticia. La ley te da derecho a pedir tus datos [gratis cada seis meses](${derechos}).`,
      ],
      [
        'No mandes otra copia de tu DNI',
        'No confíes en quien te la pida para «verificar si estás afectado». Si alguna vez tenés que mandar una, tapá lo que no haga falta y escribile encima para qué es y la fecha.',
      ],
    ],
    usado: {
      titulo: 'Si ya usaron tu identidad',
      pasos: [
        pasoDenuncia,
        [
          'Reclamale a la entidad que informó la deuda',
          `Mandale la denuncia, desconocé la operación y pedí que corrija el dato. Guardá el número de reclamo: tiene [10 días hábiles para responder](${corregirDeuda}). Si no lo corrige, podés seguir el trámite en el Banco Central.`,
        ],
        [
          'Pedí la corrección en Veraz o Nosis',
          `Si el error está en una base privada, el reclamo va directo a esa empresa. Tiene 5 días hábiles para corregirlo o borrarlo. Si no cumple, podés [denunciarla ante la AAIP](${denunciarAaip}).`,
        ],
      ],
    },
    innecesario: [
      'Sacar un DNI nuevo no cambia tu número. Hacelo si perdiste el documento o te lo robaron.',
      'No le pagues a nadie para que consulte la Central de Deudores por vos: la consulta es pública.',
    ],
    fuentes: [
      ['BCRA · Central de Deudores', deudores],
      ['BCRA · Corregir datos en la Central de Deudores', corregirDeuda],
      ['AAIP · Tus derechos sobre tus datos personales', derechos],
      ['Ley 25.326 (artículos 14, 16 y 26)', leyDatos],
    ],
  },
  cbu: {
    titulo: 'Qué hago si se filtró mi CBU, CVU o alias',
    descripcion:
      'Qué pueden hacer con tu CBU, CVU o alias, cómo frenar o revertir un débito automático que no reconocés y dónde reclamar si el banco no responde.',
    entrada: [
      'Tu CBU, tu CVU y tu alias sirven para recibir plata. Con ese dato solo no pueden entrar a tu cuenta ni hacer una transferencia.',
      'Los riesgos son dos: que te carguen un débito que no autorizaste y que te llamen haciéndose pasar por tu banco o tu billetera.',
    ],
    ahora: [
      [
        'Activá las notificaciones de movimientos',
        'Casi todos los bancos y billeteras avisan de cada movimiento. Es la forma más rápida de enterarte.',
      ],
      [
        'Revisá los débitos de los próximos meses',
        'Fijate también en los importes chicos: un débito con un nombre que no conocés puede ser una prueba.',
      ],
      [
        'Frená el débito que no corresponda',
        `Se llama «stop debit». Podés pedirlo en tu banco o en la empresa [hasta 24 horas antes del primer vencimiento](${debitos}).`,
      ],
      [
        'Cortá si te llama «tu banco»',
        `Que sepan tu nombre y tu cuenta no prueba nada. Llamá vos al número oficial. Nunca pases claves ni códigos, y si alguien dice que te transfirió por error, [verificá en tu cuenta que la plata haya entrado](${estafas}) antes de devolver algo.`,
      ],
    ],
    usado: {
      titulo: 'Si ya te debitaron algo',
      pasos: [
        [
          'Pedí la reversión',
          `Tenés [30 días corridos desde el débito](${debitos}) para pedir que te devuelvan la plata. Se pide en el banco donde tenés la cuenta o en la empresa.`,
        ],
        pasoReclamoBcra,
        pasoDenuncia,
      ],
    },
    innecesario: [
      'No hace falta cerrar la cuenta. Pensalo solo si siguen llegando débitos que no son tuyos y el banco no los frena.',
    ],
    fuentes: [
      ['BCRA · Débito directo', debitos],
      ['BCRA · Reclamar por fraude o estafa', reclamarFraude],
      ['BCRA · Cómo prevenir estafas virtuales', estafas],
    ],
  },
  tarjeta: {
    titulo: 'Qué hago si se filtró mi tarjeta',
    descripcion:
      'Cuándo conviene dar de baja la tarjeta, cómo controlar los consumos y qué plazo tenés para desconocer una compra que no hiciste.',
    entrada: [
      'Depende de lo que haya salido. Con el número completo, el vencimiento y el código de seguridad, alguien puede intentar comprar por internet.',
      'Con los últimos cuatro números no se puede pagar, pero sí hacer más creíble un llamado falso de tu banco.',
    ],
    ahora: [
      [
        'Pedí la baja si salió el número completo',
        'Pedí otra desde la aplicación o por teléfono. Si no podés hacerlo ahora, pausala: muchas aplicaciones permiten apagarla y prenderla.',
      ],
      ['Activá los avisos de consumo', 'Así ves en el momento un pago que no hiciste.'],
      [
        'Revisá los movimientos',
        'Mirá también los importes chicos: a veces se usan para probar si la tarjeta funciona antes de una compra grande.',
      ],
      [
        'No apruebes compras que no reconozcas',
        'Si te piden confirmar un pago que no hiciste, rechazalo y llamá vos al banco. No hace falta aprobar una operación para anularla.',
      ],
      [
        'Actualizá la tarjeta en tus suscripciones',
        'Cargá la nueva en los servicios que pagás todos los meses. Entrá vos a cada página, no desde un enlace.',
      ],
    ],
    usado: {
      titulo: 'Si ya te hicieron un consumo',
      pasos: [
        [
          'Avisá enseguida y desconocé el consumo',
          'Llamá al emisor, pedí la baja de la tarjeta y anotá el número de reclamo.',
        ],
        [
          'Cuestioná el resumen por escrito',
          `En las tarjetas de crédito tenés [30 días de recibido el resumen](${leyTarjetas}) para hacerlo, con una nota simple al emisor. Tiene 7 días para confirmarte que la recibió y otros 15 para corregir el error o explicarte el cargo.`,
        ],
        [
          'Pagá solo lo que reconocés',
          'Mientras dure el reclamo no pueden impedirte usar la tarjeta dentro de tu límite. Sí pueden exigirte el pago mínimo de los consumos que no cuestionaste.',
        ],
        pasoReclamoBcra,
        pasoDenuncia,
      ],
    },
    innecesario: [
      'Si lo que salió es una tarjeta de puntos o de cliente, no tenés que dar de baja nada en el banco.',
      'No hace falta cambiar de cuenta: la tarjeta nueva viene con otro número.',
    ],
    fuentes: [
      ['Ley 25.065 de tarjetas de crédito (artículos 26 a 29)', leyTarjetas],
      ['BCRA · Reclamar por fraude o estafa', reclamarFraude],
    ],
  },
  contrasena: {
    titulo: 'Qué hago si se filtró mi contraseña',
    descripcion:
      'Dónde cambiarla primero, por qué no alcanza con agregarle un número y cómo proteger tus otras cuentas con un gestor, doble factor y claves de acceso.',
    entrada: [
      'El riesgo no está solo en esa página. Quien consigue tu correo y tu contraseña los prueba en muchas otras: el correo, las redes, las tiendas.',
      'Que la empresa diga que estaba cifrada ayuda, pero no lo resuelve. Si era corta o común, se puede averiguar.',
    ],
    ahora: [
      [
        'Cambiala en la página afectada',
        'Escribí vos la dirección. No uses el enlace de un mensaje, aunque parezca el aviso de la empresa.',
      ],
      [
        'Cambiala donde la hayas repetido',
        'Empezá por tu correo electrónico. Quien entra ahí puede pedir una contraseña nueva en casi todas las demás cuentas.',
      ],
      [
        'Que la nueva sea distinta de verdad',
        'Agregar un 0 al final, cambiar una letra o poner el año no alcanza: quien tiene la anterior también prueba esas variantes. Usá al menos 12 caracteres, o varias palabras sueltas.',
      ],
      [
        'Usá un gestor de contraseñas',
        'Crea y recuerda una distinta para cada página, y vos memorizás una sola. Tu celular o tu navegador ya traen uno: Apple, Google, Microsoft y Firefox incluyen el suyo. También hay aplicaciones aparte, como Bitwarden, KeePassXC, 1Password o Proton Pass.',
      ],
      [
        'Activá la verificación en dos pasos',
        'Aunque alguien tenga tu contraseña, le va a faltar el segundo paso. Mejor con una aplicación o una llave física que con un SMS, pero con un SMS ya es mucho mejor que sin nada.',
      ],
      [
        'Probá las claves de acceso',
        'En inglés se llaman «passkeys». Entrás con la huella, la cara o el PIN del celular y no hay contraseña que robar. Suelen estar en los ajustes de seguridad.',
      ],
    ],
    usado: {
      titulo: 'Si ya entraron a una cuenta',
      pasos: [
        [
          'Sacalos',
          'Cambiá la contraseña y cerrá todas las sesiones abiertas. Suele estar en los ajustes de seguridad.',
        ],
        [
          'Revisá lo que hayan podido dejar',
          'Controlá el teléfono y el correo de recuperación. En el correo, fijate también si hay reenvíos o filtros que no creaste.',
        ],
        ['Avisales a tus contactos', 'Es común que escriban en tu nombre para pedir plata o códigos.'],
        [
          'Si no podés entrar',
          `Usá el formulario de recuperación del servicio. Si te robaron la cuenta, [hacé la denuncia](${denunciar}).`,
        ],
      ],
    },
    innecesario: [
      'No escribas tu contraseña en una página que prometa decirte si se filtró. Para saber en qué filtraciones conocidas aparece tu correo, usá [Have I Been Pwned](https://haveibeenpwned.com/), que es gratis y está en inglés.',
    ],
    fuentes: [
      ['Con Vos en la Web · Dónde denunciar un ciberdelito', denunciar],
      ['BCRA · Cómo prevenir estafas virtuales', estafas],
    ],
  },
  contacto: {
    titulo: 'Qué hago si se filtró mi teléfono, correo o dirección',
    descripcion:
      'Cómo reconocer los llamados, mensajes y correos falsos que llegan después de una filtración, y qué hacer si te quedás sin señal o ya pasaste tus datos.',
    entrada: [
      'Es lo que más se usa para engañar. El mensaje falso puede tener tu nombre, tu dirección o tu último pedido y parecer auténtico.',
    ],
    ahora: [
      [
        'No confíes aunque acierten',
        'Que sepan tu nombre, tu dirección o lo que compraste no prueba nada: pueden haberlo sacado de la filtración.',
      ],
      [
        'No toques el enlace',
        'Abrí vos la aplicación o escribí la dirección de la página. Si el aviso es cierto, lo vas a ver ahí.',
      ],
      [
        'Cortá y llamá vos',
        'El número que aparece en la pantalla se puede falsificar. Buscá el teléfono en la página oficial, en un contrato o en tu tarjeta. No pases nunca un código que te llegue por SMS o WhatsApp.',
      ],
      [
        'Si te quedás sin señal de golpe, movete rápido',
        `Alguien puede haber conseguido un [duplicado de tu línea](${estafas}) para recibir tus mensajes. Llamá a tu compañía desde otro teléfono y después a tu banco.`,
      ],
      [
        'Protegé tu WhatsApp',
        'Activá la verificación en dos pasos desde los ajustes de la cuenta. Así no alcanza con el código de seis números para robártela.',
      ],
      [
        'No aceptes paquetes que no esperás',
        'Sobre todo si hay que pagar al recibirlos. Tampoco confíes en cartas con un código QR que piden un pago o tus claves.',
      ],
    ],
    usado: {
      titulo: 'Si ya tocaste el enlace o pasaste datos',
      pasos: [
        [
          'Datos del banco',
          'Llamá a tu banco o billetera, bloqueá la tarjeta y revisá los movimientos.',
        ],
        [
          'Una contraseña',
          'Cambiala ahora mismo en esa página y en las que la hayas repetido. Tenés los pasos en [la guía de contraseñas](/guias/contrasena/).',
        ],
        [
          'Guardá las pruebas',
          'Sacá capturas del mensaje, del número y de la página. No borres la conversación.',
        ],
        pasoDenuncia,
      ],
    },
    innecesario: [
      'No hace falta cambiar de número ni de correo, salvo que recibas tantos mensajes que ya no puedas usarlos.',
    ],
    fuentes: [
      ['BCRA · Cómo prevenir estafas virtuales', estafas],
      ['Con Vos en la Web · Dónde denunciar un ciberdelito', denunciar],
      ['Ministerio Público Fiscal · UFECI', ufeci],
    ],
  },
  salud: {
    titulo: 'Qué hago si se filtraron mis datos de salud',
    descripcion:
      'Qué preguntarle al centro médico, la obra social o la prepaga, qué hacer si te amenazan con publicar tu historia clínica y cómo reclamar por los daños.',
    entrada: [
      'Un diagnóstico no se puede cambiar como una contraseña. Alguien puede usarlo para extorsionarte, para ofrecerte un tratamiento falso o para hacerse pasar por tu centro médico.',
      `La [Ley 25.326](${leyDatos}) los considera datos sensibles y obliga a guardarlos con seguridad y confidencialidad.`,
    ],
    ahora: [
      [
        'Preguntá qué salió exactamente',
        'No es lo mismo un turno que un informe o una imagen. Podés usar el texto de [Preguntale a la empresa](/guias/#preguntar) y pedir que te digan qué documentos tuyos están afectados.',
      ],
      [
        'No pagues si te amenazan',
        `Pagar no garantiza que borren nada. Guardá el mensaje, no contestes y [hacé la denuncia](${denunciar}).`,
      ],
      [
        'Controlá los turnos, los cobros y los resultados',
        'Si recibís un llamado o un mensaje que no esperabas, cortá y llamá vos al centro por su teléfono habitual.',
      ],
      [
        'No busques los archivos filtrados',
        'Pueden tener virus y contienen datos de otras personas. Si necesitás saber si estás, preguntale a la entidad.',
      ],
    ],
    usado: {
      titulo: 'Si tus datos están publicados o te perjudicaron',
      pasos: [
        [
          'Pedí que los saquen',
          `Guardá la dirección y una captura. Escribiles a la página y al buscador para que los borren. Si la entidad no te responde, podés [denunciarla ante la AAIP](${denunciarAaip}).`,
        ],
        [
          'Podés reclamar los daños',
          'La AAIP puede sancionar, pero la indemnización se reclama aparte, a la entidad o en la justicia. Conviene consultarlo con un abogado.',
        ],
      ],
    },
    innecesario: [
      'No tenés que cambiar de médico, obra social ni prepaga por la filtración. Tus derechos son los mismos si te quedás o si te vas.',
    ],
    fuentes: [
      ['Ley 25.326 (artículos 2, 7 a 10 y 31)', leyDatos],
      ['AAIP · Denunciar un incumplimiento', denunciarAaip],
      ['Con Vos en la Web · Dónde denunciar un ciberdelito', denunciar],
    ],
  },
}
