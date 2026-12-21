-- Generado para brechas.ar (PoC Argentina)
-- Borra la muestra anterior para que `pnpm datos` la sustituya en la base de datos local.
DROP TABLE IF EXISTS fuentes;
DROP TABLE IF EXISTS sanciones;
DROP TABLE IF EXISTS brechas;
DROP TABLE IF EXISTS origenes;
DROP TABLE IF EXISTS empresas;
CREATE TABLE empresas (
  id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9]*'),
  nombre TEXT NOT NULL UNIQUE,
  sector TEXT NOT NULL,
  ibex35 TEXT CHECK (ibex35 <> ''),
  gran_empresa INTEGER NOT NULL DEFAULT 0 CHECK (gran_empresa IN (0, 1)),
  publica TEXT CHECK (publica IN ('empresa', 'organismo')),
  participacion_publica TEXT CHECK (participacion_publica <> ''),
  privacidad TEXT
) STRICT;
CREATE TABLE brechas (
  empresa TEXT NOT NULL REFERENCES empresas (id),
  fecha TEXT NOT NULL CHECK (fecha IS date(fecha)),
  riesgo TEXT NOT NULL CHECK (riesgo IN ('Muy alto', 'Alto', 'Medio', 'Bajo')),
  resumen TEXT NOT NULL,
  titulo TEXT NOT NULL,
  hechos TEXT NOT NULL,
  datos TEXT NOT NULL,
  respuesta TEXT NOT NULL,
  consejo TEXT NOT NULL,
  -- Día de la última revisión editorial de la ficha.
  revision TEXT NOT NULL CHECK (revision IS date(revision) AND revision >= fecha),
  revisar TEXT CHECK (revisar IS NULL OR (revisar IS date(revisar) AND revisar > revision)),
  expuestos TEXT NOT NULL DEFAULT '',
  incidente TEXT,
  deteccion TEXT,
  aviso TEXT,
  origen TEXT REFERENCES origenes(id),
  proveedor_anonimo INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (empresa, fecha)
) STRICT;
CREATE INDEX brechas_por_fecha ON brechas (fecha DESC, empresa);
CREATE TABLE origenes (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL
) STRICT;
CREATE TABLE sanciones (
  empresa TEXT NOT NULL,
  fecha TEXT NOT NULL,
  autoridad TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('multa', 'infraccion', 'apercibimiento', 'resolucion')),
  importe INTEGER,
  pagado INTEGER,
  nota TEXT,
  expediente TEXT,
  url TEXT,
  PRIMARY KEY (empresa, fecha),
  FOREIGN KEY (empresa, fecha) REFERENCES brechas(empresa, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;
CREATE TABLE "fuentes" (
  empresa TEXT NOT NULL,
  fecha TEXT NOT NULL,
  orden INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  url TEXT NOT NULL CHECK (url = '' OR url GLOB 'https://?*'),
  PRIMARY KEY (empresa, fecha, orden),
  FOREIGN KEY (empresa, fecha) REFERENCES brechas (empresa, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;

INSERT INTO empresas (id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad) VALUES ('renaper', 'RENAPER', 'Administración', NULL, 0, 'organismo', NULL, 'privacidad@renaper.gob.ar');
INSERT INTO empresas (id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad) VALUES ('pami', 'PAMI', 'Salud', NULL, 0, 'organismo', NULL, 'privacidad@pami.org.ar');
INSERT INTO empresas (id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad) VALUES ('ansv', 'Agencia Nacional de Seguridad Vial', 'Transporte', NULL, 0, 'organismo', NULL, 'contacto@seguridadvial.gob.ar');
INSERT INTO empresas (id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad) VALUES ('cnv', 'Comisión Nacional de Valores', 'Finanzas', NULL, 0, 'organismo', NULL, 'contacto@cnv.gov.ar');
INSERT INTO empresas (id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad) VALUES ('telecom', 'Telecom Argentina', 'Telecomunicaciones', NULL, 1, NULL, NULL, 'privacidad@teco.com.ar');
INSERT INTO empresas (id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad) VALUES ('cencosud', 'Cencosud', 'Comercio', NULL, 1, NULL, NULL, 'privacidad@cencosud.com.ar');

INSERT INTO origenes (id, nombre, descripcion) VALUES ('breachforums', 'BreachForums', 'Foro clandestino de compraventa de credenciales y bases de datos exfiltradas.');
INSERT INTO origenes (id, nombre, descripcion) VALUES ('rhysida', 'Banda de ransomware Rhysida', 'Grupo de cibercrimen responsable del ataque al PAMI en agosto de 2023.');
INSERT INTO origenes (id, nombre, descripcion) VALUES ('medusa', 'Banda de ransomware Medusa', 'Grupo extorsivo que atacó los sistemas de la Comisión Nacional de Valores en 2023.');
INSERT INTO origenes (id, nombre, descripcion) VALUES ('revil', 'Banda de ransomware REvil', 'Grupo internacional de cibercrimen que comprometió terminales de Telecom Argentina en 2020.');

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES ('renaper', '2024-04-18', 'Muy alto', 'DNI, fotos y número de trámite', 'Filtración masiva del padrón del RENAPER', 'En abril de 2024 se publicó en foros clandestinos una base de datos con millones de registros del RENAPER, además de 114.000 fotos en alta resolución de ciudadanos argentinos.', 'Nombre completo, número de DNI, número de trámite, fecha de nacimiento, domicilio y fotos en alta resolución.', 'El Ministerio del Interior informó que no hubo una vulneración de sus bases centrales y atribuyó la fuga a un usuario autorizado con acceso a web services.', 'Monitorea tu informe crediticio en el BCRA y desconfía de llamadas o mensajes que citen tu número de trámite para validar trámites bancarios.', '2024-04-20', NULL, 'dni,contacto', NULL, NULL, NULL, 'breachforums', 0);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES ('renaper', '2021-10-17', 'Alto', 'DNI y fotos de figuras públicas', 'Extracción de datos del RENAPER vía credenciales del Ministerio de Salud', 'Un atacante utilizó credenciales legítimas del Ministerio de Salud asignadas a la plataforma SISA para consultar y descargar fotos y datos del RENAPER.', 'Fotos de DNI, números de trámite, firmas digitales y domicilios de figuras públicas y decenas de miles de ciudadanos.', 'El RENAPER radicó una denuncia penal en el fuero federal e inhabilitó las credenciales comprometidas del usuario externo.', 'No compartas imágenes de tu DNI en redes sociales y activa la autenticación de dos factores en todas tus cuentas.', '2021-10-20', NULL, 'dni,contacto', NULL, NULL, NULL, NULL, 0);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES ('pami', '2023-08-02', 'Muy alto', 'Datos de salud, historias clínicas y DNI', 'Ataque de ransomware de Rhysida al PAMI', 'El 2 de agosto de 2023 la banda Rhysida cifró servidores del PAMI, afectando la emisión de recetas electrónicas y órdenes médicas de 5 millones de jubilados.', 'Historias clínicas, recetas médicas, nombres, números de afiliado, DNI y datos laborales del personal del instituto.', 'PAMI implementó un plan de contingencia con recetas en papel, aisló la red y rechazó el pago del rescate exigido por los ciberdelincuentes.', 'Desconfía de comunicaciones telefónicas sobre turnos o medicamentos que soliciten transferencias o claves bancarias.', '2023-08-10', NULL, 'salud,dni,contacto', '2023-08-02', '2023-08-02', NULL, 'rhysida', 0);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES ('ansv', '2024-04-16', 'Muy alto', '5,7 millones de licencias de conducir', 'Exfiltración de base de datos de licencias de conducir', 'Se extrajo un paquete de 1,25 TB con 5,7 millones de licencias de conducir nacionales de la Agencia Nacional de Seguridad Vial, publicadas en BreachForums.', 'Imágenes del frente y dorso de las licencias, fotos de conductores, firmas, número de DNI y grupo sanguíneo.', 'La ANSV comunicó que el acceso no comprometió sistemas centrales de emisión pero reconoció la extracción y radicó la denuncia penal correspondiente.', 'Verifica periódicamente en Mi Argentina la vigencia de tus documentos y desconfía de cualquier solicitud de pago de infracciones por WhatsApp.', '2024-04-20', NULL, 'dni,contacto', NULL, NULL, NULL, 'breachforums', 0);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES ('cnv', '2023-06-07', 'Alto', 'Documentos confidenciales y financieros', 'Ransomware Medusa contra la Comisión Nacional de Valores', 'El 7 de junio de 2023 la banda Medusa atacó la CNV, exfiltrando 1,5 TB de documentos y forzando la desconexión temporal de la Autopista de Información Financiera.', 'Sumarios administrativos, contratos, actas confidenciales y correos electrónicos corporativos.', 'La CNV aisló los equipos comprometidos, restableció servicios con respaldos seguros y presentó denuncia penal en la Justicia Federal.', 'Si operás en el mercado bursátil, verificá la autenticidad de correos y circulares antes de ejecutar operaciones o compartir información.', '2023-06-15', NULL, 'contacto', '2023-06-07', '2023-06-07', NULL, 'medusa', 0);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES ('telecom', '2020-07-18', 'Alto', '18.000 terminales internas cifradas', 'Ataque de ransomware REvil a Telecom Argentina', 'El grupo REvil infectó la red interna de Telecom Argentina, cifrando estaciones de trabajo y sistemas de atención al cliente sin interrumpir la conectividad.', 'Información corporativa interna, archivos operativos y registros de gestión de clientes.', 'Telecom contuvo la propagación aislando terminales, restauró sistemas desde respaldos y no pagó el rescate exigido en criptomonedas.', 'Cambia las contraseñas asociadas a tu cuenta de autogestión de telefonía e internet y desconfía de falsas promociones comerciales.', '2020-07-25', NULL, 'contacto,contrasena', '2020-07-18', '2020-07-18', NULL, 'revil', 0);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES ('cencosud', '2020-11-15', 'Alto', 'Ransomware Egregor y sanción de la AAIP', 'Ataque a Cencosud y resolución sancionatoria de la AAIP', 'En noviembre de 2020 Cencosud sufrió un ataque de ransomware por el grupo Egregor que afectó operaciones en Argentina y Chile.', 'Datos de contacto de clientes, registros de compras y transacciones de tarjetas de crédito del grupo comercial.', 'La empresa contuvo el incidente pero fue sancionada por la AAIP por no acreditar medidas preventivas suficientes y no alertar a los afectados.', 'Revisa tus resúmenes de tarjeta de crédito y solicita el bloqueo inmediato si identificas consumos no reconocidos.', '2021-09-30', NULL, 'tarjeta,contacto', NULL, NULL, NULL, NULL, 0);

INSERT INTO sanciones (empresa, fecha, autoridad, tipo, importe, pagado, nota, expediente, url) VALUES ('cencosud', '2020-11-15', 'AAIP', 'infraccion', NULL, NULL, 'Sancionada mediante RESOL-2021-146-APN-DNPDP#AAIP por infracción al deber de seguridad.', 'EX-2020-80227129-APN-DNPDP#AAIP', 'https://www.boletinoficial.gob.ar/detalleAviso/primera/250267/20210924');

INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('renaper', '2024-04-18', 1, 'Clarín · Filtraron 65 millones de registros del RENAPER', 'https://www.clarin.com/tecnologia/filtraron-datos-renaper-publicaron-fotos-documentos-argentinos_0_xRjC3ZvZpT.html');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('renaper', '2024-04-18', 2, 'Infobae · Publicaron 114 mil fotos del RENAPER en la dark web', 'https://www.infobae.com/tecno/2024/04/18/publicaron-114-mil-fotos-del-renaper-en-la-dark-web/');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('renaper', '2021-10-17', 1, 'La Nación · Hackeo al RENAPER: denuncian el robo de datos del DNI', 'https://www.lanacion.com.ar/seguridad/hackeo-al-renaper-denuncian-el-robo-de-datos-del-dni-nid17102021/');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('pami', '2023-08-02', 1, 'PAMI · Comunicado oficial sobre el ciberataque', 'https://www.argentina.gob.ar/noticias/comunicado-de-prensa-de-pami');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('pami', '2023-08-02', 2, 'La Nación · El grupo de hackers Rhysida se adjudicó el ataque a PAMI', 'https://www.lanacion.com.ar/tecnologia/ciberataque-al-pami-los-hackers-filtraron-datos-nid14082023/');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('ansv', '2024-04-16', 1, 'Infobae · Hackearon la base de licencias de conducir: robaron 5,7 millones de datos', 'https://www.infobae.com/tecno/2024/04/16/hackearon-la-base-de-licencias-de-conducir-robaron-57-millones-de-datos/');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('cnv', '2023-06-07', 1, 'CNV · Comunicado oficial sobre incidente de seguridad informática', 'https://www.argentina.gob.ar/noticias/comunicado-de-prensa-cnv-0');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('cnv', '2023-06-07', 2, 'Clarín · Hackearon la Comisión Nacional de Valores', 'https://www.clarin.com/economia/hackearon-comision-nacional-valores-secuestraron-informacion_0_0T0R7q8P3e.html');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('telecom', '2020-07-18', 1, 'Clarín · Ciberataque a Telecom: pidieron rescate de 7,5 millones de dólares', 'https://www.clarin.com/tecnologia/ciberataque-telecom-pidieron-rescate-7-5-millones-dolares-afecto-servicios_0_P6q8hJ2Y.html');
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES ('cencosud', '2020-11-15', 1, 'Boletín Oficial · Resolución RESOL-2021-146-APN-DNPDP#AAIP', 'https://www.boletinoficial.gob.ar/detalleAviso/primera/250267/20210924');
