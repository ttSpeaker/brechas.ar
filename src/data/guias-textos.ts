import type { Dato } from './guias'

/** Título y texto. El texto admite enlaces como [texto](url). */
type Paso = [titulo: string, texto: string]

export interface Guia {
  titulo: string
  descripcion: string
  entrada: string[]
  ahora: Paso[]
  /** Qué hacer si alguien ya ha usado los datos. */
  usado: { titulo: string; pasos: Paso[] }
  /** Lo que no hace falta o no sirve. */
  innecesario: string[]
  fuentes: [string, string][]
}

/** Última vez que se contrastaron las guías con sus fuentes. */
export const revisionGuias = '2026-12-21'

const leyProteccionDatos = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/norma.htm'
const leyTarjetas = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/55000-59999/55514/texact.htm'
const reclamarBCRA = 'https://www.bcra.gob.ar/BCRAyVos/Reclamos-no-resueltos.asp'
const centralDeudores = 'https://www.bcra.gob.ar/BCRAyVos/cenusu.asp'
const denunciarUFECI = 'https://www.mpf.gob.ar/ufeci/'
const reclamarAAIP = 'https://www.argentina.gob.ar/aaip/datospersonales/reclama'

export const guias: Record<Dato, Guia> = {
  dni: {
    titulo: 'Qué hago si se ha filtrado mi DNI o pasaporte',
    descripcion:
      'Cómo comprobar si alguien pidió un crédito o abrió una cuenta con tu DNI: Central de Deudores del BCRA, informes crediticios y cómo denunciar.',
    entrada: [
      'Con tu nombre, número de DNI y número de trámite, alguien puede intentar solicitar préstamos, abrir billeteras virtuales o contratar servicios a tu nombre.',
      'El número de DNI no cambia al renovarlo. Por eso lo más útil es vigilar periódicamente si alguien lo utiliza.',
    ],
    ahora: [
      [
        'Guarda el aviso o la evidencia de la brecha',
        'Conserva capturas o correos donde conste la exposición: te servirá como prueba para desconocer créditos o trámites fraudulentos.',
      ],
      [
        'Consulta la Central de Deudores del BCRA',
        `Muestra los préstamos, tarjetas y cheques que bancos y entidades financieras tienen a tu nombre. La consulta es gratuita, inmediata y pública en el [sitio oficial del BCRA](${centralDeudores}) solo con tu CUIT o CUIL.`,
      ],
      [
        'Ejerce tu derecho de acceso en informes crediticios',
        `Cada 6 meses tienes derecho gratuito por la [Ley 25.326](${leyProteccionDatos}) a acceder a tu informe en Veraz (Equifax), Nosis o Fidelitas para confirmar que no existan deudas a tu nombre.`,
      ],
      [
        'Monitorea tus billeteras virtuales y trámites',
        'Verifica periódicamente en Mi Argentina y en tus billeteras electrónicas que no se hayan generado solicitudes ni vinculaciones no autorizadas.',
      ],
      [
        'No compartas fotos del DNI ni el número de trámite',
        'Desconfía de quien te lo pida por mensaje o WhatsApp. Si debes enviarlo para un trámite legítimo, añade una marca de agua indicando destinatario y fecha.',
      ],
    ],
    usado: {
      titulo: 'Si ya han usado tu identidad',
      pasos: [
        [
          'Radica la denuncia penal',
          `Presenta la denuncia por estafa y usurpación de identidad ante la [UFECI](${denunciarUFECI}) (denunciasufeci@mpf.gov.ar) o en la fiscalía de turno de tu jurisdicción.`,
        ],
        [
          'Intima a la empresa que reclama la deuda',
          'Envíale copia de la denuncia penal intimando a anular el contrato fraudulento y a eliminar tus datos de sus registros deudores.',
        ],
        [
          'Reclama ante la AAIP',
          `Si la empresa o el buró crediticio no rectifican o eliminan el registro irregular en 5 días hábiles, inicia un reclamo ante la [Agencia de Acceso a la Información Pública](${reclamarAAIP}).`,
        ],
      ],
    },
    innecesario: [
      'Renovar el DNI no cambia tu número de documento; solo actualiza el número de trámite.',
      'No pagues a gestores privados para consultar tus informes crediticios: la consulta en el BCRA y la Ley 25.326 son gratuitas.',
    ],
    fuentes: [
      ['BCRA · Consulta en la Central de Deudores', centralDeudores],
      ['AAIP · Reclamos por datos personales', reclamarAAIP],
      ['InfoLEG · Ley 25.326 de Protección de los Datos Personales', leyProteccionDatos],
    ],
  },
  iban: {
    titulo: 'Qué hago si se ha filtrado mi CBU o CVU',
    descripcion:
      'Qué pueden hacer con tu cuenta o alias, cómo frenar débitos automáticos no reconocidos (stop debit) y cómo reclamar ante el banco o el BCRA.',
    entrada: [
      'Con tu CBU, CVU o alias nadie puede ingresar directamente a tu cuenta bancaria ni hacer transferencias.',
      'Los riesgos principales son débitos directos indebidos o que te contacten mediante estafas telefónicas simulando ser de tu entidad bancaria.',
    ],
    ahora: [
      [
        'Activa las notificaciones en tu home banking',
        'Configura alertas automáticas por correo electrónico o aplicación móvil para cada movimiento o débito.',
      ],
      [
        'Revisa periódicamente los débitos adheridos',
        'Revisa los débitos automáticos y las solicitudes de DEBIN pendientes en tu aplicación bancaria.',
      ],
      [
        'Aplica Stop Debit o solicita la reversión',
        'Si ves un débito directo que no reconoces, tienes derecho a solicitar el stop debit y a pedir la reversión dentro de los 30 días corridos según la normativa del BCRA.',
      ],
      [
        'Desconfía de llamados de supuestos empleados bancarios',
        'Ningún banco ni billetera virtual te llamará para solicitarte claves, tokens de seguridad ni pedirte transferencias a cuentas de terceros.',
      ],
    ],
    usado: {
      titulo: 'Si ya te han debitado dinero sin autorización',
      pasos: [
        [
          'Pide la reversión al banco',
          'Presenta el reclamo formal de desconocimiento del débito ante tu banco o billetera virtual por sus canales de atención al cliente.',
        ],
        [
          'Reclama ante el BCRA',
          `Si el banco no te devuelve el importe debitado indebidamente, inicia tu reclamo formal ante la [Gerencia de Protección al Usuario de Servicios Financieros del BCRA](${reclamarBCRA}).`,
        ],
        [
          'Denuncia ante la fiscalía',
          `Si fuiste víctima de un delito informático, radica la denuncia penal ante la [UFECI](${denunciarUFECI}).`,
        ],
      ],
    },
    innecesario: [
      'No es necesario cerrar la cuenta bancaria inmediatamente; alcanza con frenar los débitos indebidos y monitorear los saldos.',
    ],
    fuentes: [
      ['BCRA · Protección al usuario de servicios financieros', reclamarBCRA],
      ['InfoLEG · Normativa del sistema de pagos y cuentas bancarias', leyProteccionDatos],
    ],
  },
  tarjeta: {
    titulo: 'Qué hago si se ha filtrado mi tarjeta bancaria',
    descripcion:
      'Cuándo hay que pausar la tarjeta, cómo impugnar compras no reconocidas bajo la Ley de Tarjetas de Crédito y cómo reclamar ante el banco.',
    entrada: [
      'Con el número completo, fecha de caducidad y código de seguridad (CVV), alguien puede intentar realizar compras online a tu nombre.',
      'Si solo se filtraron los últimos cuatro números, no pueden operar con ella.',
    ],
    ahora: [
      [
        'Pausa o anula la tarjeta de inmediato',
        'Ingresa a la aplicación de tu banco para "apagar" la tarjeta o comunícate al número de denuncias de la emisora (Visa, Mastercard, Cabal) para solicitar su reemplazo.',
      ],
      ['Activa avisos en tiempo real', 'Recibe alertas por cada consumo para detectar operaciones no autorizadas al instante.'],
      [
        'Impugna los consumos desconocidos en el plazo legal',
        `Dispones de 30 días desde la recepción del resumen para impugnar por escrito o vía home banking cualquier cargo no realizado, conforme a la [Ley 25.065 de Tarjetas de Crédito](${leyTarjetas}).`,
      ],
      [
        'No valides tokens ni operaciones sospechosas',
        'Si te llega una solicitud de validación para un pago que no estás haciendo, recházala de inmediato.',
      ],
    ],
    usado: {
      titulo: 'Si ya te han hecho un cargo',
      pasos: [
        [
          'Impugna el resumen formalmente',
          `Presenta el desconocimiento según los artículos 24 a 28 de la [Ley 25.065](${leyTarjetas}). El emisor debe emitir acuse de recibo y no puede exigir el pago de los cargos cuestionados mientras dure la investigación.`,
        ],
        [
          'Reclama ante el BCRA o Defensa del Consumidor',
          `Si la entidad bancaria no responde en término, puedes recurrir al [BCRA](${reclamarBCRA}) o a la Dirección Nacional de Defensa del Consumidor.`,
        ],
        [
          'Denuncia penal',
          `En caso de estafa con compras fraudulentas, realiza la denuncia penal correspondiente ante la [UFECI](${denunciarUFECI}).`,
        ],
      ],
    },
    innecesario: [
      'No hace falta cambiar de cuenta bancaria: la nueva tarjeta emitida tendrá una numeración distinta.',
    ],
    fuentes: [
      ['InfoLEG · Ley 25.065 de Tarjetas de Crédito (artículos 24 a 28)', leyTarjetas],
      ['BCRA · Canales de reclamo bancario', reclamarBCRA],
    ],
  },
  contrasena: {
    titulo: 'Qué hago si se ha filtrado mi contraseña',
    descripcion:
      'Dónde hay que cambiarla primero, por qué no basta con añadir un número y cómo proteger tus cuentas con un gestor, doble factor y passkeys.',
    entrada: [
      'El riesgo principal radica en la reutilización: los ciberdelincuentes prueban credenciales filtradas en servicios de correo, redes sociales y plataformas financieras.',
      'Si la contraseña era corta o predecible, los atacantes la descifran rápidamente mediante diccionarios y fuerza bruta.',
    ],
    ahora: [
      [
        'Cámbiala en la web afectada',
        'Ingresa directamente escribiendo la URL oficial en el navegador, sin usar enlaces provenientes de correos o mensajes.',
      ],
      [
        'Cámbiala en las cuentas donde la repetías',
        'Comienza por tu correo electrónico principal, ya que desde allí se gestiona la recuperación de casi todas las demás cuentas.',
      ],
      [
        'Utiliza contraseñas robustas y únicas',
        'No reutilices contraseñas ni uses variaciones simples. Utiliza al menos 14 caracteres combinando palabras o recurre a un gestor de contraseñas.',
      ],
      [
        'Usa un gestor de contraseñas',
        'Herramientas como Bitwarden, 1Password, KeePassXC o los gestores integrados de tu navegador facilitan el uso de claves únicas para cada servicio.',
      ],
      [
        'Activa la autenticación en dos factores (2FA)',
        'Prioriza aplicaciones autenticadoras (Google Authenticator, Aegis, Authy) o llaves de seguridad físicas antes que mensajes de texto (SMS).',
      ],
      [
        'Adopta claves de acceso (Passkeys)',
        'Permiten iniciar sesión de forma segura utilizando biometría (huella o rostro) o el PIN del dispositivo, eliminando el riesgo de robo de contraseña.',
      ],
    ],
    usado: {
      titulo: 'Si ya han ingresado a una de tus cuentas',
      pasos: [
        [
          'Cierra todas las sesiones abiertas',
          'Cambia la contraseña de inmediato y utiliza la opción de cerrar sesión en todos los dispositivos desde la configuración de seguridad.',
        ],
        [
          'Revisa métodos de recuperación',
          'Comprueba que no hayan modificado el correo de recuperación, el número telefónico ni configurado reglas de reenvío ocultas.',
        ],
        ['Alerta a tus contactos', 'Es habitual que los atacantes intenten pedir dinero o transferencias en tu nombre.'],
        [
          'Pide asistencia técnica o judicial',
          `Si se trata de una cuenta bancaria o sensible, denuncia ante la [UFECI](${denunciarUFECI}).`,
        ],
      ],
    },
    innecesario: [
      'No ingreses tus contraseñas en páginas que afirmen verificar si fueron filtradas. Para comprobar si tu correo figura en filtraciones públicas utiliza servicios reconocidos como Have I Been Pwned.',
    ],
    fuentes: [
      ['UFECI · Recomendaciones de seguridad informática', denunciarUFECI],
    ],
  },
  contacto: {
    titulo: 'Qué hago si se ha filtrado mi teléfono, correo o dirección',
    descripcion:
      'Cómo reconocer llamadas, SMS y correos falsos que llegan tras una filtración, y qué hacer ante sospechas de clonación de SIM (SIM swapping).',
    entrada: [
      'Los datos de contacto son los más comúnmente comercializados para desplegar campañas dirigidas de phishing, smishing y suplantación de identidad.',
    ],
    ahora: [
      [
        'Desconfía de comunicaciones no solicitadas',
        'El hecho de que el interlocutor conozca tu nombre, DNI o domicilio no acredita su legitimidad.',
      ],
      [
        'Nunca hagas clic en enlaces de mensajes o correos',
        'Accede siempre a los servicios oficiales ingresando manualmente la dirección web o mediante su aplicación oficial.',
      ],
      [
        'Corta la comunicación y verifica por canales oficiales',
        'Los atacantes pueden falsificar el identificador de llamada (spoofing). Llama tú al número oficial publicado por la entidad.',
      ],
      [
        'Atento a la pérdida repentina de señal móvil (SIM swapping)',
        'Si tu teléfono pierde cobertura de forma imprevista y prolongada, comunícate de inmediato con tu compañía de telefonía móvil y tu banco para prevenir el desvío de SMS.',
      ],
      [
        'Migra tus factores de autenticación lejos de SMS',
        'Reemplaza la verificación por SMS por aplicaciones autenticadoras o passkeys en tus cuentas principales.',
      ],
    ],
    usado: {
      titulo: 'Si ya facilitaste información sensible',
      pasos: [
        ['Datos bancarios', 'Comunícate de inmediato con tu entidad financiera para bloquear tarjetas y accesos a home banking.'],
        [
          'Contraseñas comprometidas',
          'Modifica la clave de inmediato en el servicio afectado y en cualquier otra cuenta donde la hubieses repetido.',
        ],
        [
          'Conserva registros y pruebas',
          `Guarda capturas de pantalla, remitentes, números telefónicos y radicá la denuncia penal ante la [UFECI](${denunciarUFECI}).`,
        ],
      ],
    },
    innecesario: [
      'No es necesario cambiar tu número telefónico ni tu correo de forma preventiva, salvo que el volumen de hostigamiento lo torne inviable.',
    ],
    fuentes: [
      ['UFECI · Prevención de ciberestafas y SIM swapping', denunciarUFECI],
    ],
  },
  salud: {
    titulo: 'Qué hago si se han filtrado mis datos de salud',
    descripcion:
      'Qué exigir al centro médico o prepaga, qué recaudos tomar ante extorsiones y cómo denunciar la filtración de datos sensibles.',
    entrada: [
      'Los datos relativos a la salud (diagnósticos, historias clínicas, recetas) constituyen datos sensibles según el artículo 2 de la Ley 25.326 y gozan de tutela legal agravada.',
      'Las organizaciones que los custodian están obligadas a implementar estrictas medidas de seguridad técnica y organizativa.',
    ],
    ahora: [
      [
        'Solicita información detallada a la entidad',
        'Pide por escrito que te especifiquen qué tipo de registros fueron expuestos (si historias clínicas completas, prescripciones médicas o meros turnos). Puedes utilizar nuestra plantilla de [derecho de acceso](/guias/#preguntar).',
      ],
      [
        'No accedas a extorsiones ni pagos',
        `Pagar no garantiza la eliminación de la información. Si recibes mensajes extorsivos, no respondas y presenta la denuncia inmediata ante la [UFECI](${denunciarUFECI}) o la fiscalía de turno.`,
      ],
      [
        'Desconfía de comunicaciones médicas no habituales',
        'Si te contactan para ofrecerte tratamientos milagrosos o pedir pagos adelantados por estudios, comunícate directamente con tu prestador habitual.',
      ],
      [
        'No descargues archivos procedentes de filtraciones',
        'Suelen contener malware y vulneran la intimidad de terceras personas.',
      ],
    ],
    usado: {
      titulo: 'Si tus datos fueron divulgados públicamente',
      pasos: [
        [
          'Exige la baja y bloqueo del contenido',
          `Intima formalmente a los sitios o plataformas donde se alojen los datos y presenta la denuncia ante la [AAIP](${reclamarAAIP}) para que ordene su remoción.`,
        ],
        [
          'Acción de resarcimiento civil',
          'Si la exposición indebida te ocasionó un perjuicio material o moral, el artículo 1716 y concordantes del Código Civil y Comercial y la Ley 25.326 te facultan a promover acciones judiciales de reparación de daños.',
        ],
      ],
    },
    innecesario: [
      'No es necesario desafiliarte de tu prepaga u obra social por el hecho en sí, pero sí exigirles las explicaciones formales sobre las medidas adoptadas.',
    ],
    fuentes: [
      ['InfoLEG · Ley 25.326 (artículos 2, 7 y 8 sobre datos sensibles de salud)', leyProteccionDatos],
      ['AAIP · Reclamos por datos sensibles', reclamarAAIP],
    ],
  },
}
