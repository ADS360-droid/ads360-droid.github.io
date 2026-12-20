/* ADS 360 PRO · Idiomas (español / français) · versión 2027.3.0
   Traduce la interfaz al vuelo sin tocar la lógica ni tus registros.
   · El español es el idioma original de la app.
   · Los documentos para la empresa (partes, PDF, Excel) y los mensajes de voz se mantienen en español.
   · Lo que escribes tú (notas, lugares, matrículas) nunca se traduce.
   Para añadir una traducción: agrega una línea 'texto en español':'texte en français' en FR. */
(function(){'use strict';
var KEY='ads360-config-v3';
function cfg(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return{}}}
function detect(){var c=cfg();if(c.lang==='es'||c.lang==='fr')return c.lang;return /^fr/i.test(navigator.language||'')?'fr':'es'}
var LANG=detect();

var FR={
/* --- Marca y navegación --- */
'Cada kilómetro cuenta':'Chaque kilomètre compte','Cada kilómetro cuenta.':'Chaque kilomètre compte.','ADS 360 PRO · Cada kilómetro cuenta.':'ADS 360 PRO · Chaque kilomètre compte.',
'MODO SIMULADOR · Practicas sin modificar tu historial real':'MODE SIMULATEUR · Entraînez-vous sans modifier votre historique réel',
'Inicio':'Début','Inicio provisional':'Début provisoire','Jornada':'Journée','Partes':'Rapports','Finanzas':'Finances','Más':'Plus','Navegación principal':'Navigation principale',
'Hoy':'Aujourd’hui','Día anterior':'Jour précédent','Día siguiente':'Jour suivant','Elegir día':'Choisir le jour','Anterior':'Précédent','Siguiente':'Suivant',
'Ayuda y normativa':'Aide et réglementation','Cerrar':'Fermer','Cancelar':'Annuler','Guardar':'Enregistrer','Aceptar':'Accepter','Confirmar':'Confirmer','Entendido':'Compris','Deshacer':'Annuler l’action','Borrar':'Effacer','Quitar':'Retirer','Opcional':'Facultatif','Ahora':'Maintenant','Más tarde':'Plus tard',
'Logotipo ADS 360':'Logo ADS 360','Ilustración de un camión europeo con semirremolque':'Illustration d’un camion européen avec semi-remorque',
/* --- Inicio --- */
'INICIAR JORNADA':'COMMENCER LA JOURNÉE','Iniciar jornada':'Commencer la journée','Añadir jornada pasada':'Ajouter une journée passée','Jornada de hoy':'Journée d’aujourd’hui','Fin':'Fin','Duración total':'Durée totale',
'Horas de conducción':'Heures de conduite','Otros trabajos':'Autres tâches','Disponibilidad':'Disponibilité','Pausas':'Pauses','Descansos':'Repos','Sin clasificar':'Non classé','Superpuesto (sin atribuir)':'Superposé (non attribué)',
'Km del día':'Km du jour','Gastos del día':'Dépenses du jour','Marcar descanso, libre o vacaciones':'Marquer repos, jour libre ou congés','Prevención':'Prévention',
'Datos insuficientes.':'Données insuffisantes.','Datos insuficientes':'Données insuffisantes','Descanso semanal':'Repos hebdomadaire','Tiempo de trabajo semanal':'Temps de travail hebdomadaire',
'Conducción desde la última pausa válida':'Conduite depuis la dernière pause valable','Sin jornadas registradas hasta este día.':'Aucune journée enregistrée jusqu’à ce jour.',
'Conducción por semanas':'Conduite par semaine','Dos semanas':'Deux semaines','Semana':'Semaine','Dos semanas consecutivas':'Deux semaines consécutives','Estado del día':'État du jour','Dato pendiente':'Donnée en attente',
'Día sin información: no hay jornada ni descanso confirmado. Un día sin registro no es un día de descanso.':'Jour sans information : aucune journée ni repos confirmé. Un jour sans enregistrement n’est pas un jour de repos.',
'Art. 7 · régimen general':'Art. 7 · régime général','Lunes a domingo · art. 6':'Lundi à dimanche · art. 6','5 niveles · orientativo':'5 niveaux · indicatif',
'Semana (56 h)':'Semaine (56 h)','Dos semanas (90 h)':'Deux semaines (90 h)','Semana (56 h):':'Semaine (56 h) :','Dos semanas (90 h):':'Deux semaines (90 h) :',
'No hay ningún descanso semanal confirmado (24 h o más entre jornadas).':'Aucun repos hebdomadaire confirmé (24 h ou plus entre deux journées).',
'Falta información de la semana para evaluar las 60 h.':'Il manque des informations sur la semaine pour évaluer les 60 h.',
'Semana actual incompleta.':'Semaine en cours incomplète.','Sin cuenta · solo en este móvil':'Sans compte · uniquement sur ce téléphone',
'Sincronizando…':'Synchronisation…','Error de sincronización':'Erreur de synchronisation','Sincronizado':'Synchronisé',
/* --- Jornada --- */
'Jornadas iniciadas este día':'Journées commencées ce jour','No hay jornadas iniciadas este día.':'Aucune journée commencée ce jour.','Día sin información.':'Jour sans information.',
'Hora peninsular española (Europe/Madrid).':'Heure de l’Espagne péninsulaire (Europe/Madrid).','Fecha y hora de inicio':'Date et heure de début','Fecha y hora de finalización (vacío si sigue abierta)':'Date et heure de fin (vide si elle est encore ouverte)',
'Km iniciales':'Km de départ','Km finales':'Km d’arrivée','Matrícula (opcional)':'Immatriculation (facultatif)','Vehículo':'Véhicule','Marca y modelo':'Marque et modèle','Tipo de transporte':'Type de transport','Ej.: doble tráiler':'Ex. : double remorque',
'Origen':'Origine','Destino':'Destination','Observaciones':'Observations','Eliminar jornada':'Supprimer la journée','Cambiar actividad':'Changer d’activité','Hora confirmada':'Heure confirmée',
'Nota (opcional)':'Note (facultatif)','Ej.: carga en almacén':'Ex. : chargement en entrepôt','Rellénalo solo con el vehículo estacionado.':'À remplir uniquement avec le véhicule à l’arrêt.',
'Finalizar jornada':'Terminer la journée','Fecha y hora de finalización':'Date et heure de fin','¿Dónde vas a descansar esta noche?':'Où allez-vous vous reposer cette nuit ?',
'Ya estoy en el lugar (confirmar ahora)':'J’y suis déjà (confirmer maintenant)','Si no eliges nada, no se registra ninguna pernoctación.':'Si vous ne choisissez rien, aucune nuitée n’est enregistrée.',
'Añadir tramo':'Ajouter une période','Actividad':'Activité','Conducción':'Conduite','Pausa':'Pause','Descanso':'Repos','Guardar y añadir otro':'Enregistrer et en ajouter une autre','Eliminar tramo':'Supprimer la période',
'Ej.: carga, área de servicio…':'Ex. : chargement, aire de service…','Fecha de inicio':'Date de début','Hora de inicio':'Heure de début','Fecha de fin':'Date de fin','Hora de fin':'Heure de fin',
'Fecha de inicio del tramo':'Date de début de la période','Hora de inicio del tramo':'Heure de début de la période','Fecha de fin del tramo':'Date de fin de la période','Hora de fin del tramo':'Heure de fin de la période',
'Doble tráiler':'Double remorque','Tráiler lona':'Semi bâchée','Frigorífico':'Frigorifique','Contenedor':'Conteneur','Cisterna':'Citerne','Paquetería':'Messagerie',
/* --- Calendario / historial --- */
'Matrícula, lugar o fecha':'Immatriculation, lieu ou date','Buscar en el historial':'Rechercher dans l’historique','Organizar por':'Organiser par','Día':'Jour','Mes':'Mois','Año':'Année',
'Calendario':'Calendrier','Días trabajados, descansos y vacaciones':'Jours travaillés, repos et congés','Historial':'Historique','Jornadas, viajes, repostajes y noches':'Journées, trajets, pleins et nuits',
'Todo':'Tout','Jornadas':'Journées','Viajes':'Trajets','Repostajes':'Pleins','Noches':'Nuits','Trabajado':'Travaillé','Descanso o día libre':'Repos ou jour libre','Vacaciones':'Congés','Sin información':'Sans information','Incidencia':'Incident','Pendiente':'En attente','Futuro':'Futur',
'Días trabajados':'Jours travaillés','Descansos y libres':'Repos et jours libres','Sin registros.':'Aucun enregistrement.','Km':'Km','Día libre':'Jour libre',
'L':'L','M':'M','X':'M','J':'J','V':'V','S':'S','D':'D',
/* --- Finanzas --- */
'Finanzas protegidas':'Finances protégées','Esta sección es privada y está protegida con tu PIN.':'Cette section est privée et protégée par votre code PIN.','Desbloquear con PIN':'Déverrouiller avec le PIN',
'Balance privado':'Bilan privé','Nunca se incluye en los documentos de empresa':'Jamais inclus dans les documents de l’entreprise','Presupuesto y objetivo':'Budget et objectif',
'Presupuesto mensual de gastos (€)':'Budget mensuel de dépenses (€)','Objetivo de ahorro mensual (€)':'Objectif d’épargne mensuel (€)','Sin presupuesto':'Sans budget','Sin objetivo':'Sans objectif',
'Bloquear finanzas':'Verrouiller les finances','Añadir gasto':'Ajouter une dépense','Añadir ingreso':'Ajouter un revenu','Por categorías':'Par catégories','Movimientos':'Opérations',
'Gastos':'Dépenses','Ingresos':'Revenus','Ahorro registrado':'Épargne enregistrée','Coste medio por jornada':'Coût moyen par journée','Sin jornadas':'Aucune journée','Ingreso por hora trabajada':'Revenu par heure travaillée','Ingreso por km':'Revenu par km',
'Define un presupuesto mensual más abajo para ver el restante.':'Définissez un budget mensuel ci-dessous pour voir le reste disponible.',
'Las horas trabajadas y los km salen de tus jornadas del periodo. Las multas solo cuentan si las registras como «Multas confirmadas».':'Les heures travaillées et les km proviennent de vos journées de la période. Les amendes ne comptent que si vous les enregistrez comme « Amendes confirmées ».',
'Porcentaje de ahorro':'Taux d’épargne','Previsión de gastos del mes':'Prévision des dépenses du mois','Ahorro previsto':'Épargne prévue','Sin movimientos en este periodo.':'Aucune opération sur cette période.',
'Sin movimientos. Pulsa «Añadir gasto» o «Añadir ingreso».':'Aucune opération. Touchez « Ajouter une dépense » ou « Ajouter un revenu ».',
'Gasto':'Dépense','Ingreso':'Revenu','Importe (€)':'Montant (€)','Categoría':'Catégorie','Fecha':'Date','Eliminar movimiento':'Supprimer l’opération',
'Confirmo que es una multa real y notificada. Las posibles infracciones y las multas simuladas nunca se descuentan solas.':'Je confirme qu’il s’agit d’une amende réelle et notifiée. Les infractions possibles et les amendes simulées ne sont jamais déduites automatiquement.',
'Salario':'Salaire','Dietas':'Indemnités de repas','Horas extraordinarias':'Heures supplémentaires','Complementos':'Primes','Otros ingresos':'Autres revenus','Alimentación':'Alimentation','Transporte':'Transport','Café':'Café','Aparcamiento':'Stationnement','Alojamiento':'Hébergement','Multas confirmadas':'Amendes confirmées','Otros gastos':'Autres dépenses','Vivienda':'Logement','Combustible personal':'Carburant personnel','Gastos de moto':'Dépenses moto','Ahorro':'Épargne',
/* --- Menú Más --- */
'Cuenta y sincronización':'Compte et synchronisation','Tus datos en Android y iPhone':'Vos données sur Android et iPhone','Asistente inteligente':'Assistant intelligent','Escribe o dicta y lo reparto':'Écrivez ou dictez, je m’occupe du reste',
'Academia':'Académie','IA, tacógrafo, finanzas y más':'IA, chronotachygraphe, finances et plus','Normativa':'Réglementation','Reglas que se aplican y límites':'Règles appliquées et limites','Infracciones':'Infractions','Estado, compensaciones e historial':'État, compensations et historique',
'Estadísticas':'Statistiques','Gráficos y comparativas':'Graphiques et comparatifs','Vehículos':'Véhicules','Historial por matrícula':'Historique par immatriculation','Centro de descargas':'Centre de téléchargements','Empresa, personal o a medida':'Entreprise, personnel ou sur mesure',
'Copias de seguridad':'Sauvegardes','Exportar e importar tus datos':'Exporter et importer vos données','Configuración':'Paramètres','Avisos, apariencia y guardado':'Alertes, apparence et stockage','Perfil personal':'Profil personnel','Conductor, vehículo, firma y PIN':'Conducteur, véhicule, signature et PIN',
'Simulador':'Simulateur','Practica sin tocar tu historial':'Entraînez-vous sans toucher à votre historique','Ajustes':'Réglages','Partes de empresa':'Rapports d’entreprise',
/* --- Estadísticas --- */
'Meses':'Mois','Semanas':'Semaines','Balance acumulado':'Bilan cumulé','Comparativa':'Comparatif','Por periodo':'Par période','Acumulado':'Cumulé','Comparar con año anterior':'Comparer avec l’année précédente','Ver tabla de datos':'Voir le tableau de données',
'Reparto de actividades':'Répartition des activités','Dentro de las jornadas':'Pendant les journées','Kilómetros por vehículo':'Kilomètres par véhicule','Trabajo efectivo':'Travail effectif','Descansos (en jornada)':'Repos (pendant la journée)','Duración media de jornada':'Durée moyenne de journée',
'Media diaria de km':'Moyenne quotidienne de km','Km de viajes':'Km de trajets','Pernoctaciones en el camión':'Nuitées dans le camion','Descansos confirmados':'Repos confirmés','Días sin información':'Jours sans information','Incidencias':'Incidents','Conducción por mes':'Conduite par mois','Duración de jornadas':'Durée des journées',
'Duración media':'Durée moyenne','Cond.':'Cond.','Trabajo':'Travail','Disp.':'Disp.','Desc.':'Repos','Sin clasif.':'Non class.','Días trab.':'Jours trav.','Sin actividades registradas en este periodo.':'Aucune activité enregistrée sur cette période.','Sin jornadas.':'Aucune journée.',
/* --- IA --- */
'Intérprete local · sin conexión':'Interprète local · hors ligne','Interpretar':'Interpréter','Dictar':'Dicter','¿Cómo funciona y cómo conectar una IA en línea?':'Comment ça marche et comment connecter une IA en ligne ?',
'Escribe o dicta lo que has hecho. Lo reparto entre jornada, tacógrafo, viajes, consumo, pernoctaciones y gastos personales, te enseño una vista previa editable y no guardo nada sin tu confirmación. Para dictar, usa el micrófono del teclado.':'Écrivez ou dictez ce que vous avez fait (en espagnol). Je le répartis entre journée, chronotachygraphe, trajets, consommation, nuitées et dépenses personnelles, je vous montre un aperçu modifiable et je n’enregistre rien sans votre confirmation. Pour dicter, utilisez le micro du clavier.',
'Para conectar un modelo de IA en línea en el futuro: crea un pequeño servidor propio que guarde la clave de la API, y haz que la app llame a ese servidor. Nunca pegues una clave de API dentro de este archivo HTML ni dentro del APK: cualquiera podría leerla. Las funciones que dependan de internet se marcarán como «en línea»; el registro, los cálculos y los avisos seguirán funcionando sin conexión.':'Pour connecter un modèle d’IA en ligne à l’avenir : créez un petit serveur qui garde la clé d’API et faites appeler ce serveur par l’app. Ne collez jamais une clé d’API dans ce fichier HTML ni dans l’APK : n’importe qui pourrait la lire. Les fonctions dépendant d’internet seront marquées « en ligne » ; l’enregistrement, les calculs et les alertes continueront de fonctionner hors ligne.',
'Tacógrafo digital':'Chronotachygraphe numérique','Prevención de infracciones':'Prévention des infractions','Gestión financiera':'Gestion financière','Inteligencia artificial':'Intelligence artificielle','Automatización':'Automatisation','Organización profesional':'Organisation professionnelle',
'Academia ADS 360':'Académie ADS 360','Ejercicios de dificultad progresiva (niveles 1 a 3). Tu progreso se guarda en este dispositivo.':'Exercices de difficulté progressive (niveaux 1 à 3). Votre progression est enregistrée sur cet appareil.',
/* --- Configuración / aplicación --- */
'Aplicación':'Application','Modo':'Mode','Navegador':'Navigateur','Aplicación instalada':'Application installée','Archivo local':'Fichier local','Sin conexión':'Hors ligne','Preparando…':'Préparation…','Preparada':'Prête','No disponible aquí':'Non disponible ici',
'Almacenamiento permanente':'Stockage permanent','Concedido':'Accordé','No concedido todavía':'Pas encore accordé','Actualización':'Mise à jour','Al día':'À jour','Conexión':'Connexion','En línea':'En ligne',
'Notificaciones del sistema':'Notifications système','Permitidas':'Autorisées','Bloqueadas':'Bloquées','Sin permiso':'Sans autorisation','No disponibles':'Non disponibles','Instalar aplicación':'Installer l’application','Buscar actualizaciones':'Rechercher des mises à jour',
'Instálala para abrirla a pantalla completa desde tu pantalla de inicio.':'Installez-la pour l’ouvrir en plein écran depuis votre écran d’accueil.',
'Con la app instalada, los avisos con la pantalla apagada dependen de Android: si cierras la app del todo, pueden no llegar.':'Avec l’app installée, les alertes écran éteint dépendent d’Android : si vous fermez complètement l’app, elles peuvent ne pas arriver.',
'Avisos':'Alertes','Mensajes de voz en español':'Messages vocaux en espagnol','Sonido':'Son','Vibración':'Vibration','Probar aviso':'Tester une alerte','Permitir notificaciones':'Autoriser les notifications',
'Avisan cuando falten estos minutos para la pausa de 4 h 30, para las 9 h de conducción y para la hora límite del descanso diario.':'Elles préviennent quand il reste ces minutes avant la pause de 4 h 30, avant les 9 h de conduite et avant l’heure limite du repos journalier.',
'En el navegador, los avisos solo funcionan con ADS 360 abierta y la pantalla encendida. Para avisos en segundo plano usa la app Android.':'Dans le navigateur, les alertes ne fonctionnent qu’avec ADS 360 ouverte et l’écran allumé. Pour des alertes en arrière-plan, utilisez l’app Android.',
'Apariencia':'Apparence','Automático':'Automatique','Claro':'Clair','Oscuro':'Sombre','Margen inferior extra':'Marge inférieure supplémentaire','Auméntalo si el visor de tu móvil tapa la parte de abajo.':'Augmentez-la si votre support de téléphone cache le bas de l’écran.','Normal':'Normale',
'Guardado':'Stockage','Pedir guardado persistente':'Demander un stockage persistant','Guardado persistente no confirmado: el navegador podría borrar los datos si necesita espacio. Exporta copias con frecuencia.':'Stockage persistant non confirmé : le navigateur pourrait effacer les données s’il manque d’espace. Exportez souvent des sauvegardes.',
'Idioma · Langue':'Langue · Idioma','Español':'Español','Français':'Français',
/* --- Partes de empresa --- */
'Consumo':'Consommation','Kilómetros':'Kilomètres','Pernoctaciones':'Nuitées','Todos los vehículos':'Tous les véhicules','Control mensual de consumo':'Suivi mensuel de la consommation','Gasoil del mes':'Gazole du mois','AdBlue del mes':'AdBlue du mois','Gasoil de hoy':'Gazole du jour',
'Km entre repostajes':'Km entre les pleins','Consumo medio':'Consommation moyenne','Incoherencias':'Incohérences','El consumo medio necesita dos repostajes con «depósito lleno» y kilometraje del mismo vehículo.':'La consommation moyenne nécessite deux pleins « réservoir plein » avec le kilométrage du même véhicule.',
'Ver documento':'Voir le document','Añadir repostaje':'Ajouter un plein','Control mensual de consumo. Se reutilizan los datos de tu perfil.':'Suivi mensuel de la consommation. Les données de votre profil sont réutilisées.',
'Hora':'Heure','Matrícula':'Immatriculation','Kilometraje actual':'Kilométrage actuel','Litros de gasoil':'Litres de gazole','Litros de AdBlue':'Litres d’AdBlue','Depósito lleno (necesario para calcular el consumo medio)':'Réservoir plein (nécessaire pour calculer la consommation moyenne)',
'Tarjeta':'Carte','Lugar de repostaje':'Lieu du plein','Fotografía del ticket':'Photo du ticket','Hacer foto o elegir':'Prendre une photo ou choisir','Quitar foto':'Retirer la photo',
'La foto se guarda en tu móvil. El reconocimiento de texto no está disponible sin conexión: escribe tú los litros y el kilometraje.':'La photo est enregistrée sur votre téléphone. La reconnaissance de texte n’est pas disponible hors ligne : saisissez vous-même les litres et le kilométrage.',
'Eliminar repostaje':'Supprimer le plein','Añadir viaje':'Ajouter un trajet','Parte semanal de kilómetros.':'Rapport hebdomadaire des kilomètres.','Fecha del viaje':'Date du trajet','Vacío o cargado':'Vide ou chargé','Cargado':'Chargé','Vacío':'Vide','Sin indicar':'Non indiqué',
'Km de salida':'Km de départ','Km de llegada':'Km d’arrivée','Fecha y hora de carga':'Date et heure de chargement','Fecha y hora de descarga':'Date et heure de déchargement','Mercancía':'Marchandise','Eliminar viaje':'Supprimer le trajet',
'Fecha de carga':'Date de chargement','Hora de carga':'Heure de chargement','Fecha de descarga':'Date de déchargement','Hora de descarga':'Heure de déchargement','Introducir kilometraje':'Saisir le kilométrage',
'Añadir pernoctación':'Ajouter une nuitée','Fecha (noche del)':'Date (nuit du)','¿Dónde?':'Où ?','En el camión':'Dans le camion','En casa':'À la maison','En un hotel':'À l’hôtel','Otro lugar':'Autre lieu','Pendiente de confirmar':'À confirmer','Estado':'État','Prevista':'Prévue','Confirmada':'Confirmée',
'Localidad':'Localité','Provincia':'Province','País':'Pays','Lugar de estacionamiento':'Lieu de stationnement','Eliminar pernoctación':'Supprimer la nuitée',
/* --- Vehículos --- */
'Cada matrícula conserva su propio historial de jornadas, viajes, kilómetros y consumo, aunque cambies de camión o de remolque.':'Chaque immatriculation conserve son propre historique de journées, trajets, kilomètres et consommation, même si vous changez de camion ou de remorque.',
'Añadir vehículo':'Ajouter un véhicule','Aún no hay vehículos. Se añaden solos al registrar una matrícula, o pulsa «Añadir vehículo».':'Aucun véhicule pour l’instant. Ils s’ajoutent seuls quand vous saisissez une immatriculation, ou touchez « Ajouter un véhicule ».',
'Tipo':'Type','Remolque':'Remorque','Rígido':'Porteur','Otro':'Autre','Notas':'Notes','Quitar de la lista':'Retirer de la liste','Quitarlo de la lista no borra sus jornadas, viajes ni repostajes.':'Le retirer de la liste ne supprime pas ses journées, trajets ni pleins.','Cabeza tractora':'Tracteur',
/* --- Infracciones --- */
'Estado actual':'État actuel','Orientativo':'Indicatif','Qué falta para evaluar':'Ce qui manque pour évaluer','Compensaciones de descanso semanal':'Compensations de repos hebdomadaire','Historial de posibles infracciones':'Historique des infractions possibles','Ver normativa':'Voir la réglementation',
'Descanso semanal:':'Repos hebdomadaire :','Tiempo de trabajo semanal:':'Temps de travail hebdomadaire :','No hay descansos semanales reducidos registrados.':'Aucun repos hebdomadaire réduit enregistré.','No hay posibles infracciones en tu historial con datos completos.':'Aucune infraction possible dans votre historique avec des données complètes.',
'Correcto':'Correct','Cerca del límite':'Proche de la limite','Atención inmediata':'Attention immédiate','Posible infracción':'Infraction possible','Información insuficiente':'Information insuffisante',
/* --- Descargas --- */
'Empresa':'Entreprise','Personal':'Personnel','Personalizado':'Personnalisé','Periodo':'Période','Fecha de referencia':'Date de référence','Desde':'Du','Hasta':'Au','Documentos':'Documents','Opciones':'Options','Vista previa':'Aperçu',
'Antes de descargar, compartir o imprimir verás el documento completo.':'Avant de télécharger, partager ou imprimer, vous verrez le document complet.','Modo empresa.':'Mode entreprise.',
'Se excluyen siempre: salario, ingresos, gastos personales, ahorro, presupuesto, alquiler, multas personales, deudas, datos bancarios, notas privadas de jornadas y conversaciones con el asistente. No van en ninguna hoja, pestaña ni metadato.':'Toujours exclus : salaire, revenus, dépenses personnelles, épargne, budget, loyer, amendes personnelles, dettes, données bancaires, notes privées des journées et conversations avec l’assistant. Ils ne figurent dans aucune feuille, onglet ni métadonnée.',
'Parte semanal de kilómetros':'Rapport hebdomadaire des kilomètres','Parte mensual de pernoctaciones':'Rapport mensuel des nuitées','Resumen de jornadas':'Résumé des journées','Historial de viajes':'Historique des trajets','Plantillas en blanco (sin datos)':'Modèles vierges (sans données)',
'Incluir logotipo de la empresa (no hay logotipo en Perfil)':'Inclure le logo de l’entreprise (aucun logo dans le Profil)','Incluir mi firma (no hay firma guardada)':'Inclure ma signature (aucune signature enregistrée)','Incluir pernoctaciones previstas (marcadas)':'Inclure les nuitées prévues (marquées)','Añadir fotos de tickets al PDF de consumo':'Ajouter les photos des tickets au PDF de consommation',
'Excel':'Excel','CSV':'CSV','Imprimir':'Imprimer','Compartir':'Partager','WhatsApp':'WhatsApp','Correo':'E-mail','Cerrar vista previa':'Fermer l’aperçu','Registro confirmado':'Enregistrement confirmé',
/* --- Copias --- */
'Copia de rescate':'Copie de secours','Descargar copia de rescate':'Télécharger la copie de secours','Incluir las fotos de los tickets (archivo más grande)':'Inclure les photos des tickets (fichier plus lourd)','Exportar copia (JSON)':'Exporter une sauvegarde (JSON)','Importar copia':'Importer une sauvegarde',
'Copiar o pegar la copia como texto':'Copier ou coller la sauvegarde en texte','Mostrar mi copia':'Afficher ma sauvegarde','Copiar texto':'Copier le texte','Importar este texto':'Importer ce texte','Pega aquí el texto de una copia para importarla':'Collez ici le texte d’une sauvegarde pour l’importer',
'Exportación completa (privada)':'Export complet (privé)','Incluye finanzas: no la envíes a la empresa':'Inclut les finances : ne l’envoyez pas à l’entreprise','Excel (.xlsx)':'Excel (.xlsx)','CSV jornadas':'CSV journées','CSV tramos':'CSV périodes','CSV finanzas':'CSV finances',
'Informe mensual (PDF)':'Rapport mensuel (PDF)','Imprimir mes':'Imprimer le mois','Informe anual (PDF)':'Rapport annuel (PDF)','Imprimir año':'Imprimer l’année','Para obtener el PDF, elige «Guardar como PDF» en el diálogo de impresión.':'Pour obtenir le PDF, choisissez « Enregistrer au format PDF » dans la fenêtre d’impression.',
'Zona de peligro':'Zone de danger','Borrar todos los datos':'Effacer toutes les données',
'Exporta una copia cada semana y siempre antes de cambiar de móvil o de navegador. Admite copias de versiones anteriores de ADS 360.':'Exportez une sauvegarde chaque semaine et toujours avant de changer de téléphone ou de navigateur. Les sauvegardes des versions précédentes d’ADS 360 sont acceptées.',
'ADS 360 no pudo leer tus registros al abrirse y guardó una copia intacta de lo que había. Descárgala e impórtala con «Importar copia».':'ADS 360 n’a pas pu lire vos enregistrements à l’ouverture et a gardé une copie intacte. Téléchargez-la puis importez-la avec « Importer une sauvegarde ».',
/* --- Perfil --- */
'Conductor':'Conducteur','Nombre del conductor':'Nom du conducteur','Nombre para el saludo':'Prénom pour la salutation','Tu nombre':'Votre prénom','Empresa (aparece en el título del parte de kilómetros)':'Entreprise (apparaît dans le titre du rapport kilométrique)',
'Vehículo habitual':'Véhicule habituel','Se reutiliza en los partes':'Réutilisé dans les rapports','Nº de camión':'N° de camion','Primer remolque':'Première remorque','Segundo remolque':'Deuxième remorque','Base':'Base','Tarjeta de combustible':'Carte carburant','Guardar perfil':'Enregistrer le profil',
'Logotipo de la empresa':'Logo de l’entreprise','Elegir imagen':'Choisir une image','Súbelo tú si tu empresa te lo facilita. Solo aparece si lo marcas al descargar.':'Ajoutez-le si votre entreprise vous le fournit. Il n’apparaît que si vous le cochez au téléchargement.',
'Mi firma':'Ma signature','Dibujar firma':'Dessiner la signature','Borrar firma':'Effacer la signature','Se guarda en tu móvil y solo se añade a un documento cuando lo autorizas en la descarga.':'Elle reste sur votre téléphone et n’est ajoutée à un document que si vous l’autorisez au téléchargement.',
'PIN de finanzas':'PIN des finances','Crear PIN':'Créer un PIN','Quitar PIN':'Retirer le PIN','Bloquear ahora':'Verrouiller maintenant','Sin logotipo':'Sans logo','Sin firma guardada':'Aucune signature enregistrée','Sin PIN: cualquiera con tu móvil puede ver tus finanzas.':'Sans PIN : toute personne ayant votre téléphone peut voir vos finances.',
'PIN':'PIN','Repite el PIN':'Répétez le PIN','El PIN impide que otra persona vea tus finanzas en este móvil. Los datos no se cifran: no es una caja fuerte.':'Le PIN empêche une autre personne de voir vos finances sur ce téléphone. Les données ne sont pas chiffrées : ce n’est pas un coffre-fort.',
'Tu firma':'Votre signature','Firma con el dedo dentro del recuadro.':'Signez avec le doigt dans le cadre.','Guardar firma':'Enregistrer la signature','Recuadro de firma':'Cadre de signature',
/* --- Cuenta --- */
'Cuenta ADS 360':'Compte ADS 360','Iniciar sesión':'Se connecter','Crear cuenta':'Créer un compte','Correo electrónico':'Adresse e-mail','Contraseña':'Mot de passe','Repite la contraseña':'Répétez le mot de passe','Mínimo 8 caracteres':'8 caractères minimum','Mostrar contraseña':'Afficher le mot de passe','Ocultar contraseña':'Masquer le mot de passe',
'Entrar':'Se connecter','¿Has olvidado tu contraseña?':'Mot de passe oublié ?','Continuar con Google':'Continuer avec Google','Continuar con Apple':'Continuer avec Apple','o':'ou','tucorreo@gmail.com':'votreadresse@gmail.com',
'Tu nombre (para el saludo)':'Votre prénom (pour la salutation)','Ej.: Adama':'Ex. : Adama','He leído y acepto la':'J’ai lu et j’accepte la','política de privacidad':'politique de confidentialité','Política de privacidad':'Politique de confidentialité',
'Guarda tus registros en tu base de datos privada y sincronízalos entre Android y iPhone. Sin cuenta, ADS 360 sigue funcionando solo en este móvil.':'Enregistrez vos données dans votre base privée et synchronisez-les entre Android et iPhone. Sans compte, ADS 360 continue de fonctionner uniquement sur ce téléphone.',
'Mi cuenta':'Mon compte','Correo':'E-mail','Acceso':'Accès','Correo y contraseña':'E-mail et mot de passe','Última sincronización':'Dernière synchronisation','Cambios pendientes':'Modifications en attente','Todavía no':'Pas encore','Error':'Erreur','Al día ':'À jour ',
'Sincronizar ahora':'Synchroniser maintenant','Cerrar sesión':'Se déconnecter','Tu nombre (aparece en el saludo)':'Votre prénom (apparaît dans la salutation)','Guardar nombre':'Enregistrer le prénom','Privacidad':'Confidentialité',
'Tus registros solo son visibles con tu cuenta: la base de datos bloquea el acceso a cualquier otro usuario.':'Vos enregistrements ne sont visibles qu’avec votre compte : la base de données bloque l’accès à tout autre utilisateur.',
'No se suben: el PIN de finanzas, las fotos de los tickets, tu firma, el simulador ni los ajustes de avisos y apariencia de cada móvil.':'Ne sont pas envoyés : le PIN des finances, les photos des tickets, votre signature, le simulateur ni les réglages d’alertes et d’apparence de chaque téléphone.',
'Si usas la jornada abierta en dos móviles a la vez, se queda el último cambio.':'Si vous utilisez la journée ouverte sur deux téléphones à la fois, la dernière modification est conservée.',
'Cerrar sesión y borrar datos de este móvil':'Se déconnecter et effacer les données de ce téléphone','Borrar mis datos de la nube':'Effacer mes données du cloud','Descargar la copia previa a la sincronización':'Télécharger la copie antérieure à la synchronisation',
'Mis derechos (RGPD)':'Mes droits (RGPD)','Puedes descargar todo lo que hay guardado en la nube con tu cuenta y eliminar la cuenta en cualquier momento.':'Vous pouvez télécharger tout ce qui est enregistré dans le cloud avec votre compte et supprimer le compte à tout moment.',
'Descargar mis datos de la nube':'Télécharger mes données du cloud','Eliminar mi cuenta':'Supprimer mon compte','Nueva contraseña':'Nouveau mot de passe','Guardar contraseña':'Enregistrer le mot de passe','Ahora no':'Pas maintenant',
'Recuperar contraseña':'Récupérer le mot de passe','Te enviaremos un enlace a tu correo. Ábrelo en este móvil y podrás escribir una contraseña nueva.':'Nous vous enverrons un lien par e-mail. Ouvrez-le sur ce téléphone pour choisir un nouveau mot de passe.','Enviar enlace':'Envoyer le lien','Volver':'Retour',
'Un momento…':'Un instant…','Entrando…':'Connexion…','Creando cuenta…':'Création du compte…','Enviando…':'Envoi…','Guardando…':'Enregistrement…','Preparando…':'Préparation…',
'Escribe un correo válido.':'Saisissez une adresse e-mail valide.','Escribe tu contraseña.':'Saisissez votre mot de passe.','La contraseña debe tener al menos 8 caracteres.':'Le mot de passe doit contenir au moins 8 caractères.','Las dos contraseñas no coinciden.':'Les deux mots de passe ne correspondent pas.',
'Para crear la cuenta, acepta la política de privacidad.':'Pour créer le compte, acceptez la politique de confidentialité.','Necesitas conexión a internet para entrar. La app sigue funcionando sin conexión.':'Une connexion internet est nécessaire pour se connecter. L’app continue de fonctionner hors ligne.',
'Correo o contraseña incorrectos.':'E-mail ou mot de passe incorrect.','Todavía no has confirmado tu correo. Abre el enlace que te enviamos.':'Vous n’avez pas encore confirmé votre e-mail. Ouvrez le lien que nous vous avons envoyé.',
'Ya existe una cuenta con ese correo. Inicia sesión o recupera la contraseña.':'Un compte existe déjà avec cette adresse. Connectez-vous ou récupérez le mot de passe.','Sesión iniciada. Tus registros se están sincronizando.':'Connecté. Vos enregistrements sont en cours de synchronisation.',
'Todo sincronizado.':'Tout est synchronisé.','Sin conexión. Los cambios se enviarán cuando vuelva internet.':'Hors ligne. Les modifications seront envoyées au retour d’internet.','Correo confirmado. Ya has iniciado sesión.':'E-mail confirmé. Vous êtes connecté.','Escribe tu nueva contraseña.':'Saisissez votre nouveau mot de passe.',
'Contraseña cambiada. Ya has iniciado sesión.':'Mot de passe modifié. Vous êtes connecté.','Sin conexión con el servidor. Se reintentará automáticamente.':'Pas de connexion au serveur. Nouvelle tentative automatique.','El registro de cuentas nuevas está cerrado por ahora.':'La création de nouveaux comptes est fermée pour le moment.',
'Cuenta eliminada. Tus registros siguen en este móvil.':'Compte supprimé. Vos enregistrements restent sur ce téléphone.','Sesión cerrada. Tus registros siguen en este móvil.':'Déconnecté. Vos enregistrements restent sur ce téléphone.','Sesión cerrada y registros borrados de este móvil.':'Déconnecté et enregistrements effacés de ce téléphone.',
'Eliminar mi cuenta ':'Supprimer mon compte ','Sí, eliminar la cuenta':'Oui, supprimer le compte','Cambiar de cuenta':'Changer de compte','Cambiar a esta cuenta':'Passer à ce compte','Borrar este móvil':'Effacer ce téléphone','Borrar de la nube':'Effacer du cloud','Sí, borrar definitivamente':'Oui, effacer définitivement',
'Se eliminarán tu cuenta y TODOS tus datos de la nube. Antes se descargará una copia de tus datos. Los registros de este móvil se conservan hasta que tú los borres.':'Votre compte et TOUTES vos données du cloud seront supprimés. Une copie de vos données sera d’abord téléchargée. Les enregistrements de ce téléphone sont conservés jusqu’à ce que vous les effaciez.',
'Tus registros se quedan en este móvil.':'Vos enregistrements restent sur ce téléphone.','Nombre borrado.':'Prénom effacé.',
/* --- Actualizaciones / instalación --- */
'Instala ADS 360 PRO':'Installez ADS 360 PRO','Ábrela desde tu pantalla de inicio, sin barra del navegador.':'Ouvrez-la depuis votre écran d’accueil, sans barre du navigateur.','Instalar':'Installer',
'Nueva versión disponible':'Nouvelle version disponible','Tus registros y tu sesión se conservan.':'Vos enregistrements et votre session sont conservés.','Ver novedades':'Voir les nouveautés','Actualizar ahora':'Mettre à jour','Novedades':'Nouveautés','Novedades de esta versión':'Nouveautés de cette version',
'Tienes una jornada en curso: puedes actualizar al terminarla.':'Vous avez une journée en cours : vous pourrez mettre à jour à la fin.','La aplicación se recargará en unos segundos. No perderás registros ni la sesión.':'L’application va se recharger dans quelques secondes. Vous ne perdrez ni vos enregistrements ni votre session.',
'Tienes una jornada en curso. Si actualizas ahora, la jornada sigue guardada, pero te recomendamos hacerlo al terminar.':'Vous avez une journée en cours. Si vous mettez à jour maintenant, la journée reste enregistrée, mais nous vous conseillons de le faire à la fin.',
'Tienes una jornada en curso. Tus registros están guardados y no se perderán, pero la app se recargará. ¿Actualizar ahora?':'Vous avez une journée en cours. Vos enregistrements sont sauvegardés et ne seront pas perdus, mais l’app va se recharger. Mettre à jour maintenant ?',
'Actualizando…':'Mise à jour…','Buscando actualizaciones…':'Recherche de mises à jour…','Sin conexión: inténtalo cuando tengas internet.':'Hors ligne : réessayez quand vous aurez internet.','Disponible':'Disponible',
'Bienvenido a ADS 360 PRO':'Bienvenue dans ADS 360 PRO','Tus registros se guardan':'Vos enregistrements sont stockés','solo en este móvil':'uniquement sur ce téléphone',', dentro de esta aplicación. No se envían a ningún servidor.':', dans cette application. Ils ne sont envoyés à aucun serveur.',
'¿Ya usabas ADS 360 en otro archivo o en otro navegador? Allí, ve a':'Vous utilisiez déjà ADS 360 dans un autre fichier ou navigateur ? Là-bas, allez dans','Más → Copias de seguridad → Exportar copia':'Plus → Sauvegardes → Exporter une sauvegarde',
'. Después impórtala aquí y recuperarás tus jornadas, partes y finanzas.':'. Importez-la ensuite ici pour récupérer vos journées, rapports et finances.',
'Haz una copia de seguridad cada semana: si borras los datos de Chrome o desinstalas la app, los registros se pueden perder.':'Faites une sauvegarde chaque semaine : si vous effacez les données de Chrome ou désinstallez l’app, les enregistrements peuvent être perdus.',
'Importar una copia':'Importer une sauvegarde','Completar mi perfil':'Compléter mon profil','Empezar':'Commencer',
/* --- Ayuda y normativa --- */
'Aviso':'Avertissement','Normas de referencia':'Textes de référence','Referencias que calcula':'Références calculées','Cómo calcula':'Méthode de calcul','Niveles de aviso':'Niveaux d’alerte',
'ADS 360 es una herramienta personal de organización y seguimiento. No sustituye al tacógrafo digital ni a sus registros oficiales. Sus avisos son orientativos y no evalúan todas las excepciones ni todos los requisitos legales.':'ADS 360 est un outil personnel d’organisation et de suivi. Il ne remplace pas le chronotachygraphe numérique ni ses enregistrements officiels. Ses alertes sont indicatives et n’évaluent pas toutes les exceptions ni toutes les exigences légales.',
': el tacógrafo y su uso.':' : le chronotachygraphe et son utilisation.','y':'et',': tiempo de trabajo de los conductores (pausas del trabajo efectivo).':' : temps de travail des conducteurs (pauses du travail effectif).',': clasificación de infracciones.':' : classification des infractions.',
'Trabajo efectivo:':'Travail effectif :','un descanso semanal reducido se compensa en bloque antes del final de la tercera semana siguiente.':'un repos hebdomadaire réduit est compensé en une fois avant la fin de la troisième semaine suivante.',
'Los minutos sin actividad registrada son «Sin clasificar». Nunca se suponen descanso.':'Les minutes sans activité enregistrée sont « Non classées ». Elles ne sont jamais considérées comme du repos.',
'Los minutos de tramos superpuestos no se atribuyen a ninguna actividad y se cuentan una sola vez.':'Les minutes de périodes superposées ne sont attribuées à aucune activité et ne sont comptées qu’une fois.',
'Conducir un doble tráiler no es conducción en equipo: aquí siempre se calcula como un solo conductor.':'Conduire un double remorque n’est pas de la conduite en équipage : ici, le calcul se fait toujours pour un seul conducteur.',
'Verde · Correcto':'Vert · Correct','Según los datos disponibles.':'Selon les données disponibles.','Amarillo · Cerca del límite':'Jaune · Proche de la limite','Naranja · Atención inmediata':'Orange · Attention immédiate','Rojo · Posible infracción':'Rouge · Infraction possible',
'Con datos completos, una cifra supera la referencia. Es orientativo.':'Avec des données complètes, une valeur dépasse la référence. C’est indicatif.','Gris · Información insuficiente':'Gris · Information insuffisante','La app te dice qué falta para evaluarlo.':'L’app vous indique ce qui manque pour l’évaluer.',
'Normalmente quedan 30 min o menos.':'Il reste généralement 30 min ou moins.','Normalmente quedan 15 min o menos, o ya ha pasado la hora del descanso normal.':'Il reste généralement 15 min ou moins, ou l’heure du repos normal est déjà passée.',
'Privacidad de las descargas':'Confidentialité des téléchargements',
'En el modo empresa nunca se incluyen salario, ingresos, gastos, ahorro, presupuesto, alquiler, multas personales, deudas, datos bancarios, notas privadas de jornadas ni lo que escribes al asistente. Los archivos se crean en tu móvil y no llevan metadatos personales.':'En mode entreprise, ne sont jamais inclus : salaire, revenus, dépenses, épargne, budget, loyer, amendes personnelles, dettes, données bancaires, notes privées des journées ni ce que vous écrivez à l’assistant. Les fichiers sont créés sur votre téléphone et ne contiennent aucune métadonnée personnelle.',
'Funciones con limitaciones':'Fonctions avec limites','Reconocimiento de texto de tickets:':'Reconnaissance de texte des tickets :','no está disponible sin conexión en un archivo HTML. Puedes adjuntar la foto y escribir los datos. La futura app Android podría hacerlo con el reconocimiento de texto del propio teléfono.':'non disponible hors ligne dans un fichier HTML. Vous pouvez joindre la photo et saisir les données. La future app Android pourrait le faire avec la reconnaissance de texte du téléphone.',
'Avisos con la app cerrada:':'Alertes avec l’app fermée :','solo en la app Android (APK). En el navegador avisan con la app abierta.':'uniquement dans l’app Android (APK). Dans le navigateur, elles fonctionnent avec l’app ouverte.',
'Compartir por WhatsApp o correo:':'Partager par WhatsApp ou e-mail :','usa el menú de compartir del móvil. Si el navegador no lo permite, el archivo se descarga y tú lo adjuntas.':'utilisez le menu de partage du téléphone. Si le navigateur ne le permet pas, le fichier est téléchargé et vous le joignez.',
'Instalar como aplicación (PWA):':'Installer comme application (PWA) :','requiere publicar el archivo en una web con https. Abierto desde Descargas no se puede instalar como PWA; usa el APK.':'nécessite de publier le fichier sur un site en https. Ouvert depuis Téléchargements, il ne peut pas être installé comme PWA ; utilisez l’APK.',
'PIN:':'PIN :','impide que otra persona vea tus finanzas en este móvil, pero los datos no se cifran.':'empêche une autre personne de voir vos finances sur ce téléphone, mais les données ne sont pas chiffrées.',
'Importes de las sanciones':'Montants des sanctions','La app no muestra importes: en España dependen del porcentaje de exceso, de la clasificación de la infracción y del baremo vigente, que se ha actualizado varias veces. Consulta la LOTT consolidada en el BOE o a tu asociación profesional.':'L’app n’affiche pas de montants : en Espagne, ils dépendent du pourcentage de dépassement, de la classification de l’infraction et du barème en vigueur, mis à jour plusieurs fois. Consultez la LOTT consolidée au BOE ou votre association professionnelle.',
'Lo que NO evalúa':'Ce qu’elle N’évalue PAS','Excepciones, fuerza mayor, transbordadores o trenes, conducción en equipo, compensaciones de descansos semanales reducidos ni normas de otros países.':'Exceptions, force majeure, ferries ou trains, conduite en équipage, compensations de repos hebdomadaires réduits ni règles d’autres pays.',
'Nunca declara una infracción ni el cumplimiento global de la normativa.':'Elle ne déclare jamais une infraction ni la conformité globale à la réglementation.','Avisos en segundo plano':'Alertes en arrière-plan','Seguridad':'Sécurité',
'Usa la app solo con el vehículo estacionado. Los avisos de voz están pensados para no tener que mirar el móvil.':'Utilisez l’app uniquement véhicule à l’arrêt. Les alertes vocales sont conçues pour ne pas avoir à regarder le téléphone.',
'En el navegador, los avisos de voz y sonido solo funcionan con la app abierta y la pantalla encendida. En la app Android de ADS 360, los avisos se programan como notificaciones del sistema, aunque Android puede retrasarlas con el ahorro de batería.':'Dans le navigateur, les alertes vocales et sonores ne fonctionnent qu’avec l’app ouverte et l’écran allumé. Dans l’app Android d’ADS 360, les alertes sont programmées comme notifications système, mais Android peut les retarder avec l’économie de batterie.',
'Hora peninsular española, con los cambios de hora. El tacógrafo registra en UTC: sus días y semanas pueden empezar 1 o 2 h antes.':'Heure de l’Espagne péninsulaire, avec les changements d’heure. Le chronotachygraphe enregistre en UTC : ses jours et semaines peuvent commencer 1 ou 2 h plus tôt.',
'La conducción diaria se aproxima con la conducción de cada jornada. El periodo de 24 h empieza al inicio de la jornada si confirmas el descanso anterior.':'La conduite journalière est approchée par la conduite de chaque journée. La période de 24 h commence au début de la journée si vous confirmez le repos précédent.',
'Art. 6:':'Art. 6 :','Art. 7:':'Art. 7 :','Art. 8:':'Art. 8 :',
'9 h de conducción diaria (10 h dos veces por semana), 56 h semanales, 90 h en dos semanas.':'9 h de conduite journalière (10 h deux fois par semaine), 56 h par semaine, 90 h sur deux semaines.',
'tras 4 h 30 de conducción, pausa de 45 min o de 15 min seguida de 30 min, en ese orden.':'après 4 h 30 de conduite, pause de 45 min ou de 15 min suivie de 30 min, dans cet ordre.',
'descanso diario normal de 11 h (o 3 h + 9 h) o reducido de 9 h, como máximo tres reducidos entre dos descansos semanales; debe completarse dentro de las 24 h siguientes al fin del descanso anterior. Descanso semanal normal de 45 h o reducido de 24 h, que debe empezar como máximo al final de seis periodos de 24 h.':'repos journalier normal de 11 h (ou 3 h + 9 h) ou réduit de 9 h, au maximum trois réduits entre deux repos hebdomadaires ; il doit être pris dans les 24 h suivant la fin du repos précédent. Repos hebdomadaire normal de 45 h ou réduit de 24 h, qui doit commencer au plus tard à la fin de six périodes de 24 h.',
'no más de 6 h seguidas de trabajo sin pausa; pausas de 30 min si trabajas entre 6 y 9 h, y de 45 min si trabajas más de 9 h (fraccionables en periodos de 15 min).':'pas plus de 6 h de travail consécutives sans pause ; pauses de 30 min si vous travaillez entre 6 et 9 h, et de 45 min au-delà de 9 h (fractionnables en périodes de 15 min).',
'Trabajo nocturno (RD 1561/1995, art. 10 bis.1):':'Travail de nuit (RD 1561/1995, art. 10 bis.1) :','si trabajas entre las 22:00 y las 6:00, la jornada de trabajo diaria no puede superar 10 h por cada periodo de 24 h.':'si vous travaillez entre 22:00 et 6:00, la durée de travail journalière ne peut dépasser 10 h par période de 24 h.',
'Tiempo de trabajo semanal (Directiva 2002/15/CE, art. 4):':'Temps de travail hebdomadaire (directive 2002/15/CE, art. 4) :','máximo 60 h en una semana; la media de 48 h en cuatro meses no se evalúa.':'maximum 60 h par semaine ; la moyenne de 48 h sur quatre mois n’est pas évaluée.',
'Compensaciones (art. 8.6):':'Compensations (art. 8.6) :',', arts. 6 a 8, modificado por el':', art. 6 à 8, modifié par le','Reglamento (CE) 561/2006':'Règlement (CE) 561/2006','Reglamento (UE) 2020/1054':'Règlement (UE) 2020/1054','Reglamento (UE) 165/2014':'Règlement (UE) 165/2014','Directiva 2002/15/CE':'Directive 2002/15/CE','Reglamento (UE) 2016/403':'Règlement (UE) 2016/403',
'(LOTT, arts. 140–143) y su Reglamento (ROTT): infracciones y sanciones en España; y':'(LOTT, art. 140–143) et son règlement (ROTT) : infractions et sanctions en Espagne ; et',
'. Texto consolidado en EUR-Lex (versión consultada: 31/12/2024): eur-lex.europa.eu/legal-content/ES/ALL/?uri=CELEX:32006R0561':'. Texte consolidé sur EUR-Lex (version consultée : 31/12/2024) : eur-lex.europa.eu/legal-content/FR/ALL/?uri=CELEX:32006R0561',
/* --- Jornada en curso / panel en tiempo real --- */
'Jornada en curso':'Journée en cours','Inicio de conducción':'Début de conduite','Tiempo transcurrido':'Temps écoulé','Conducción acumulada':'Conduite cumulée','Conducción restante':'Conduite restante','Próxima pausa':'Prochaine pause','No evaluable':'Non évaluable',
'Tiempo para la pausa':'Temps avant la pause','Al finalizar':'À la fin','Límite del descanso diario':'Limite du repos journalier','Confirma el descanso previo':'Confirmez le repos précédent','Reincorporación si descansas ahora':'Reprise si vous vous reposez maintenant',
'Gastos de hoy':'Dépenses du jour','Posibles infracciones':'Infractions possibles','Panel en tiempo real':'Tableau en temps réel','Se actualiza solo':'Mise à jour automatique','Desde la última pausa válida':'Depuis la dernière pause valable','Conducción diaria':'Conduite journalière',
'sin confirmar':'non confirmé','Jornada hasta el descanso':'Journée jusqu’au repos','Conducción restante hoy':'Conduite restante aujourd’hui','Registro rápido':'Saisie rapide','Confirma la hora al cambiar':'Confirmez l’heure au changement',
'Pausa 15 min':'Pause 15 min','Pausa 30 min':'Pause 30 min','Pausa 45 min':'Pause 45 min','Carga':'Chargement','Descarga':'Déchargement','Repostaje':'Plein',
'Carga, descarga y repostaje se registran como «Otros trabajos» y abren su parte.':'Chargement, déchargement et plein sont enregistrés comme « Autres tâches » et ouvrent leur rapport.',
'Planificador':'Planificateur','Si sigues conduciendo sin interrupciones':'Si vous continuez à conduire sans interruption','Inicio de jornada':'Début de journée','Inicio real de la conducción':'Début réel de la conduite','Inicio de pausa (4 h 30 de conducción)':'Début de pause (4 h 30 de conduite)',
'Fin de pausa de 45 min':'Fin de la pause de 45 min','Conducción diaria de 9 h alcanzada':'Conduite journalière de 9 h atteinte',
'Para calcular las horas límite del descanso, confirma en la pestaña Jornada que antes de empezar hiciste un descanso ininterrumpido.':'Pour calculer les heures limites du repos, confirmez dans l’onglet Journée que vous avez pris un repos ininterrompu avant de commencer.',
'Se recalcula al registrar pausas, cargas, descargas, disponibilidad u otras actividades.':'Recalculé à chaque pause, chargement, déchargement, disponibilité ou autre activité enregistrée.',
'En curso':'En cours','Ver jornada':'Voir la journée','Conducción sin pausa válida por encima de 4 h 30 min':'Conduite sans pause valable au-delà de 4 h 30 min','Pausa de 4 h 30':'Pause de 4 h 30','Descanso diario':'Repos journalier',
'Confirma el descanso anterior en la pestaña Jornada para calcular las horas límite.':'Confirmez le repos précédent dans l’onglet Journée pour calculer les heures limites.','Restante: no evaluable':'Restant : non évaluable','Ahora, en la jornada en curso.':'Maintenant, dans la journée en cours.',
'ahora':'maintenant','Recorridos':'Parcours','Máxima conducción seguida sin pausa válida:':'Conduite continue maximale sans pause valable :','· Trabajo efectivo:':'· Travail effectif :','· Conducción:':'· Conduite :','¿Fue un descanso ininterrumpido?':'Était-ce un repos ininterrompu ?','Sí':'Oui','No':'Non',
'Editar jornada':'Modifier la journée','Línea de tiempo de la jornada':'Chronologie de la journée','Pausa de 4 h 30:':'Pause de 4 h 30 :','Descanso diario:':'Repos journalier :','Logotipo ADS 360 ':'Logo ADS 360',
'Esta versión usa reglas locales en español: funciona sin internet y tus datos no salen del teléfono. Entiende horas (11:13), duraciones («dos horas y dieciséis minutos», «media hora»), kilómetros, actividades (conducir, pausa, descanso, carga, descarga, espera) y gastos o ingresos en euros.':'Cette version utilise des règles locales en espagnol : elle fonctionne sans internet et vos données ne quittent pas le téléphone. Écrivez en espagnol : elle comprend les heures (11:13), les durées (« dos horas y dieciséis minutos »), les kilomètres, les activités (conducir, pausa, descanso, carga, descarga, espera) et les dépenses ou revenus en euros.',
'ene':'janv.','feb':'févr.','mar':'mars','abr':'avr.','may':'mai','jun':'juin','jul':'juil.','ago':'août','sep':'sept.','oct':'oct.','nov':'nov.','dic':'déc.',
'Tienes una jornada en curso: podrás actualizar cuando la termines.':'Vous avez une journée en cours : vous pourrez mettre à jour à la fin.',
'Tienes una jornada en curso: la actualización se aplicará cuando la termines. Tus registros están guardados.':'Vous avez une journée en cours : la mise à jour s’appliquera à la fin. Vos enregistrements sont sauvegardés.',
/* --- Trayectos de la jornada (2027.3.0) --- */
'Kilómetros':'Kilomètres','Km al salir':'Km au départ','Km al llegar':'Km à l’arrivée','Distancia (km), si no tienes las dos lecturas':'Distance (km), si vous n’avez pas les deux relevés','Ej.: 340.120':'Ex. : 340.120','Ej.: 340.265':'Ex. : 340.265','Ej.: 145':'Ex. : 145',
'Kilómetros pendientes':'Kilomètres en attente','Revisa los kilómetros: solo números (por ejemplo 340.855).':'Vérifiez les kilomètres : uniquement des chiffres (par exemple 340.855).',
'La lectura final del cuentakilómetros es menor que la inicial: toca para revisarla.':'Le relevé final du compteur est inférieur au relevé initial : touchez pour le vérifier.',
'La lectura final del cuentakilómetros es menor que la inicial. Revísala.':'Le relevé final du compteur est inférieur au relevé initial. Vérifiez-le.',
'Más de 5.000 km en un trayecto: revisa las lecturas.':'Plus de 5 000 km pour un trajet : vérifiez les relevés.','Más de 5.000 km en un trayecto: revisa la distancia.':'Plus de 5 000 km pour un trajet : vérifiez la distance.',
'La distancia escrita tiene que ser mayor que 0.':'La distance saisie doit être supérieure à 0.',
'Añadir trayecto':'Ajouter un trajet','Editar trayecto':'Modifier le trajet','Salida':'Départ','Llegada':'Arrivée','Salida: ahora':'Départ : maintenant','Llegada: ahora':'Arrivée : maintenant','Quitar llegada':'Effacer l’arrivée',
'Fecha de salida':'Date de départ','Hora de salida':'Heure de départ','Fecha de llegada':'Date d’arrivée','Hora de llegada':'Heure d’arrivée','Déjala vacía si aún no has llegado.':'Laissez vide si vous n’êtes pas encore arrivé.',
'Duración del trayecto':'Durée du trajet','Pendiente de llegada':'Arrivée en attente','Revisar':'À vérifier','Eliminar trayecto':'Supprimer le trajet','¿Eliminar este trayecto?':'Supprimer ce trajet ?','Trayecto eliminado':'Trajet supprimé',
'Duración del trayecto: tiempo transcurrido entre la salida y la llegada, con las paradas incluidas. No es tiempo de conducción del tacógrafo y no se suma a él.':'Durée du trajet : temps écoulé entre le départ et l’arrivée, arrêts compris. Ce n’est pas du temps de conduite du chronotachygraphe et il ne s’y ajoute pas.',
'Duración del trayecto: tiempo transcurrido entre salida y llegada, con paradas. No es tiempo de conducción y no se suma al tacógrafo.':'Durée du trajet : temps écoulé entre départ et arrivée, arrêts compris. Ce n’est pas du temps de conduite et il ne s’ajoute pas au chronotachygraphe.',
'Sin trayectos. Añade el origen, el destino, la salida y la llegada de cada desplazamiento de esta jornada.':'Aucun trajet. Ajoutez l’origine, la destination, le départ et l’arrivée de chaque déplacement de cette journée.',
'Indica la fecha y la hora de salida.':'Indiquez la date et l’heure de départ.','Completa la fecha y la hora de llegada, o déjalas vacías.':'Complétez la date et l’heure d’arrivée, ou laissez-les vides.',
'Completa la fecha y la hora de llegada, o déjalas vacías si aún no has llegado.':'Complétez la date et l’heure d’arrivée, ou laissez-les vides si vous n’êtes pas encore arrivé.',
'Duración del trayecto: pendiente de llegada':'Durée du trajet : arrivée en attente','Esa hora no existe (cambio de hora) o no es válida.':'Cette heure n’existe pas (changement d’heure) ou n’est pas valide.',
'Esa hora no existe (cambio de hora) o no es válida. Revisa la salida y la llegada.':'Cette heure n’existe pas (changement d’heure) ou n’est pas valide. Vérifiez le départ et l’arrivée.',
'La llegada es anterior a la salida. Corrige la fecha o la hora de llegada.':'L’arrivée est antérieure au départ. Corrigez la date ou l’heure d’arrivée.','Indica el origen y el destino.':'Indiquez l’origine et la destination.',
'El trayecto dura más de 72 h. Revisa las fechas.':'Le trajet dure plus de 72 h. Vérifiez les dates.','La llegada es anterior a la salida: toca para corregirla.':'L’arrivée est antérieure au départ : touchez pour la corriger.',
'Hora no válida (cambio de hora): toca para corregirla.':'Heure non valide (changement d’heure) : touchez pour la corriger.',
/* --- Presupuesto mensual y deudas --- */
'Mes y año del presupuesto':'Mois et année du budget','Previsto':'Prévu','Gastado':'Dépensé','Queda':'Reste','Alquiler':'Loyer','Comida':'Alimentation (repas)','Luz':'Électricité','Agua':'Eau','Teléfono y WiFi':'Téléphone et WiFi','Moto y transporte':'Moto et transport','Vivienda':'Logement',
'Total gastos base':'Total des dépenses de base','Ingreso neto previsto':'Revenu net prévu','Margen antes de la cuota':'Marge avant la mensualité',
'Los importes previstos no son movimientos: lo que registras en Gastos cubre lo previsto y no se suma dos veces. Las cuotas de deudas van aparte, en «Deudas y cuotas».':'Les montants prévus ne sont pas des opérations : ce que vous enregistrez en Dépenses couvre le prévu et n’est pas compté deux fois. Les mensualités des dettes sont à part, dans « Dettes et mensualités ».',
'Queda para el mes':'Reste pour le mois','Media diaria disponible':'Moyenne journalière disponible','Días restantes':'Jours restants','Saldo':'Solde','Editar desglose':'Modifier la répartition',
'Deudas y cuotas':'Dettes et mensualités','Solo en este dispositivo y en tu copia personal. No se sincroniza ni sale en los partes de empresa.':'Uniquement sur cet appareil et dans votre copie personnelle. Pas de synchronisation ni d’inclusion dans les rapports de l’entreprise.','Cambia de mes con ‹ ›':'Changez de mois avec ‹ ›','Gastos base del mes':'Dépenses de base du mois',
'(se paga aparte)':'(payée à part)','(ya descontada del ingreso: no se resta otra vez)':'(déjà déduite du revenu : elle n’est pas soustraite une deuxième fois)','Gastos previstos':'Dépenses prévues','Sobrante':'Excédent','Faltante':'Manque',
'Pagado':'Payé','Pagada':'Payée','Saldo restante':'Solde restant','Cuotas pendientes':'Mensualités restantes','Cuotas pagadas':'Mensualités payées',
'La cuota se paga aparte: se suma a los gastos previstos del mes. Marcar una cuota como pagada no crea un gasto nuevo: no la registres también en Movimientos.':'La mensualité est payée à part : elle s’ajoute aux dépenses prévues du mois. Marquer une mensualité comme payée ne crée pas de nouvelle dépense : ne l’enregistrez pas aussi dans Opérations.',
'La cuota ya viene descontada de tu ingreso neto. Marcar una cuota como pagada no crea un gasto nuevo: no la registres también en Movimientos.':'La mensualité est déjà déduite de votre revenu net. Marquer une mensualité comme payée ne crée pas de nouvelle dépense : ne l’enregistrez pas aussi dans Opérations.',
'Sin pagar':'Non payée','Marcar pagada':'Marquer payée','Desmarcar':'Annuler le paiement','Editar':'Modifier','Eliminar deuda':'Supprimer la dette','Añadir deuda':'Ajouter une dette','Nueva deuda':'Nouvelle dette','Editar deuda':'Modifier la dette',
'Ingreso neto previsto (€)':'Revenu net prévu (€)','Alquiler (€)':'Loyer (€)','Comida (€)':'Alimentation (€)','Moto y transporte (€)':'Moto et transport (€)','Luz (€)':'Électricité (€)','Agua (€)':'Eau (€)','Teléfono y WiFi (€)':'Téléphone et WiFi (€)','Otros gastos (€)':'Autres dépenses (€)','Otros gastos':'Autres dépenses',
'Comida cuenta los gastos de Alimentación y Café; Alquiler, los de Alquiler y Vivienda; Moto y transporte, los de Moto, Transporte y Combustible personal; Otros gastos, los de Otros, Aparcamiento y Alojamiento.':'Alimentation compte les dépenses Alimentation et Café ; Loyer, celles de Loyer et Logement ; Moto et transport, celles de Moto, Transport et Carburant personnel ; Autres dépenses, celles de Autres, Stationnement et Hébergement.',
'Guardar desglose':'Enregistrer la répartition','Quitar desglose':'Supprimer la répartition','Sin definir':'Non défini','Sin intereses ni comisiones':'Sans intérêts ni frais','Nombre':'Nom','Importe total (€)':'Montant total (€)','Número de meses':'Nombre de mois','Mes de la primera cuota':'Mois de la première mensualité','Mes provisional':'Mois provisoire',
'¿Cómo se paga la cuota?':'Comment la mensualité est-elle payée ?','La pago aparte':'Je la paie à part','Ya descontada de mi ingreso':'Déjà déduite de mon revenu','Guardar deuda':'Enregistrer la dette','Ej.: préstamo familiar':'Ex. : prêt familial','Ej.: 6':'Ex. : 6',
'Presupuesto general: se usa en los meses que no tienen desglose propio.':'Budget général : utilisé pour les mois sans répartition propre.','Crea uno para fijar el ingreso neto previsto y los gastos base de este mes. No se copia a otros meses.':'Créez-en une pour fixer le revenu net prévu et les dépenses de base de ce mois. Elle n’est pas copiée vers d’autres mois.',
'Define el presupuesto':'Définissez le budget','Crea el desglose del mes en «Presupuesto y objetivo», con el ingreso neto previsto, para ver el resultado.':'Créez la répartition du mois dans « Budget et objectif », avec le revenu net prévu, pour voir le résultat.',
'Real Decreto 1561/1995':'Real Decreto 1561/1995 (Espagne)','Ley 16/1987 de Ordenación de los Transportes Terrestres':'Loi espagnole 16/1987 sur les transports terrestres (LOTT)'
};
var DIAS={'Lunes':'Lundi','Martes':'Mardi','Miércoles':'Mercredi','Jueves':'Jeudi','Viernes':'Vendredi','Sábado':'Samedi','Domingo':'Dimanche'};
var MESES={enero:'janvier',febrero:'février',marzo:'mars',abril:'avril',mayo:'mai',junio:'juin',julio:'juillet',agosto:'août',septiembre:'septembre',octubre:'octobre',noviembre:'novembre',diciembre:'décembre'};
var MCORTO={ene:'janv.',feb:'févr.',mar:'mars',abr:'avr.',may:'mai',jun:'juin',jul:'juil.',ago:'août',sep:'sept.',oct:'oct.',nov:'nov.',dic:'déc.'};
var SALUDO={'Buenos días':'Bonjour','Buenas tardes':'Bon après-midi','Buenas noches':'Bonsoir'};
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function mesL(m){var k=m.toLowerCase();return MESES[k]?(m.charAt(0)===m.charAt(0).toUpperCase()?cap(MESES[k]):MESES[k]):m}
function fecha(s){/* «Sábado, 19 de diciembre de 2026» → «Samedi 19 décembre 2026» ; «19 dic» → «19 déc.» */
  return s.replace(/\b(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo), (\d{1,2}) de ([a-záéíóú]+) de (\d{4})/g,function(_,d,n,m,y){return DIAS[d]+' '+n+' '+mesL(m)+' '+y})
   .replace(/\b(\d{1,2}) de ([a-z]+) de (\d{4})/g,function(_,n,m,y){return n+' '+mesL(m)+' '+y})
   .replace(/\b(\d{1,2}) (ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b/g,function(_,n,m){return n+' '+MCORTO[m]})
   .replace(/\b(Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre)\b/g,function(m){return mesL(m)})}
function sub(t){return FR[t]!==undefined?FR[t]:fecha(t)}
/* Frases con datos variables */
var PAT=[
 [/^Hola, (.+)\.$/,function(m){return'Bonjour, '+(m[1]==='conductor'?'chauffeur':m[1])+'.'}],
 [/^(Buenos días|Buenas tardes|Buenas noches) · (.+)$/,function(m){return SALUDO[m[1]]+' · '+fecha(m[2])}],
 [/^Hora peninsular española · UTC\+(\d)(?: \((invierno|verano)\))?$/,function(m){return'Heure de l’Espagne péninsulaire · UTC+'+m[1]+(m[2]?' ('+(m[2]==='verano'?'été':'hiver')+')':'')}],
 [/^Hora peninsular española · horario de (invierno|verano), UTC\+(\d)$/,function(m){return'Heure de l’Espagne péninsulaire · heure d’'+(m[1]==='verano'?'été':'hiver')+', UTC+'+m[2]}],
 [/^(.*), (\d{1,2}) de ([a-z]+) de (\d{4})(: (.+))?$/,function(m){var r=fecha(m[0].split(': ')[0]);return m[5]?r+' : '+sub(m[6]):r}],
 [/^(🟢|🟡|🟠|🔴|⚪) ([^:]+?): (\d+)$/,function(m){return m[1]+' '+(FR[m[2]]||m[2])+' : '+m[3]}],
 [/^Semana del (.+)$/,function(m){return'Semaine du '+fecha(m[1])}],
 [/^Desde el (.+)$/,function(m){return'Depuis le '+fecha(m[1])}],
 [/^de (\d.*)$/,function(m){return'sur '+m[1]}],
 [/^Km: (.+)$/,function(m){return'Km : '+m[1]}],
 [/^(\d[\d.,]*) (repostajes?|movimientos?|registros?|jornadas?|viajes?|noches?|pernoctaciones?)$/,function(m){var w={repostaje:'plein',repostajes:'pleins',movimiento:'opération',movimientos:'opérations',registro:'enregistrement',registros:'enregistrements',jornada:'journée',jornadas:'journées',viaje:'trajet',viajes:'trajets',noche:'nuit',noches:'nuits',pernoctacion:'nuitée',pernoctaciones:'nuitées'};return m[1]+' '+(w[m[2]]||m[2])}],
 [/^Año (\d{4})$/,function(m){return'Année '+m[1]}],
 [/^Versión (.+)$/,function(m){return'Version '+m[1]}],
 [/^Evolución del consumo (\d{4})$/,function(m){return'Évolution de la consommation '+m[1]}],
 [/^Evolución (\d{4})$/,function(m){return'Évolution '+m[1]}],
 [/^Sin repostajes en (.+)\.$/,function(m){return'Aucun plein en '+fecha(m[1]).toLowerCase()+'.'}],
 [/^No hay jornadas en (.+)\.$/,function(m){return'Aucune journée en '+mesL(m[1])+'.'}],
 [/^([A-Z][a-z]+(?: \d{4})?): ingresos (.+), gastos (.+)$/,function(m){return fecha(m[1])+' : revenus '+m[2]+', dépenses '+m[3]}],
 [/^([A-Z][a-z]+ \d{4}): (.+)$/,function(m){return fecha(m[1])+' : '+m[2]}],
 [/^(\d+) de (\d+) correctas(?: · (\d+) respondidas)?$/,function(m){return m[1]+' sur '+m[2]+' correctes'+(m[3]!==undefined?' · '+m[3]+' répondues':'')}],
 [/^Guardado automático activo\. Historial real: (\d+) jornadas y (\d+) movimientos\.$/,function(m){return'Enregistrement automatique actif. Historique réel : '+m[1]+' journées et '+m[2]+' opérations.'}],
 [/^Sincronizado · (.+)$/,function(m){return'Synchronisé · '+m[1]}],
 [/^Sin conexión · (\d+) pendientes$/,function(m){return'Hors ligne · '+m[1]+' en attente'}],
 [/^Sin conexión · Sin cuenta · solo en este móvil$/,function(){return'Hors ligne · Sans compte · uniquement sur ce téléphone'}],
 [/^(\d+) cambios por enviar$/,function(m){return m[1]+' modifications à envoyer'}],
 [/^(\d+) pendientes$/,function(m){return m[1]+' en attente'}],
 [/^Nueva versión (.+) disponible$/,function(m){return'Nouvelle version '+m[1]+' disponible'}],
 [/^Disponible \((.+)\)( · al terminar la jornada)?$/,function(m){return'Disponible ('+m[1]+')'+(m[2]?' · à la fin de la journée':'')}],
 [/^Tienes la última versión \((.+)\)\.$/,function(m){return'Vous avez la dernière version ('+m[1]+').'}],
 [/^hoy a las (.+)$/,function(m){return'aujourd’hui à '+m[1]}],
 [/^(\d\d\/\d\d) a las (.+)$/,function(m){return m[1]+' à '+m[2]}],
 [/^Nombre guardado: (.+)\.$/,function(m){return'Prénom enregistré : '+m[1]+'.'}],
 [/^Descargado: (\d+) registros guardados en la nube\.$/,function(m){return'Téléchargé : '+m[1]+' enregistrements stockés dans le cloud.'}],
 [/^Te hemos enviado un correo a (.+)\. Ábrelo y toca el enlace para confirmar la cuenta\. Después inicia sesión aquí\.$/,function(m){return'Nous avons envoyé un e-mail à '+m[1]+'. Ouvrez-le et touchez le lien pour confirmer le compte. Connectez-vous ensuite ici.'}],
 [/^Si existe una cuenta con (.+), recibirás un enlace en unos minutos\. Revisa también la carpeta de spam\.$/,function(m){return'Si un compte existe avec '+m[1]+', vous recevrez un lien dans quelques minutes. Vérifiez aussi les spams.'}],
 [/^Has iniciado sesión(?: como (.+))?\.$/,function(m){return'Vous êtes connecté'+(m[1]?' en tant que '+m[1]:'')+'.'}],
 [/^Última confirmación: la cuenta (.+) se eliminará definitivamente\. No se puede deshacer\.$/,function(m){return'Dernière confirmation : le compte '+m[1]+' sera supprimé définitivement. Cette action est irréversible.'}],
 [/^(Datos insuficientes(?: para evaluar la semana| para las dos semanas)?)[.:] (.+)$/,function(m){var a={'Datos insuficientes':'Données insuffisantes','Datos insuficientes para evaluar la semana':'Données insuffisantes pour évaluer la semaine','Datos insuficientes para las dos semanas':'Données insuffisantes pour les deux semaines'}[m[1]];
   return a+(m[0].charAt(m[1].length)==='.'?'. ':' : ')+fecha(m[2]).replace(/Días sin información:/g,'Jours sans information :').replace(/Semana del/g,'Semaine du').replace(/Semana actual incompleta\./g,'Semaine en cours incomplète.')}],
 [/^Conducción desde las (\d\d:\d\d)$/,function(m){return'Conduite depuis '+m[1]}],
 [/^(.+) · reducido (.+)$/,function(m){return m[1]+' · réduit '+m[2]}],
 [/^(.+) \(\+1 h ampl\.\)$/,function(m){return m[1]+' (+1 h prolong.)'}],
 [/^Ampliación a 10 h disponible \((\d) de 2 usadas\)$/,function(m){return'Prolongation à 10 h disponible ('+m[1]+' sur 2 utilisées)'}],
 [/^Con ampliación a 10 h \((\d) de 2\)$/,function(m){return'Avec prolongation à 10 h ('+m[1]+' sur 2)'}],
 [/^(.+) de (\d+ h)\.$/,function(m){return m[1]+' sur '+m[2]+'.'}],
 [/^(\d\d:\d\d) → en curso · (.+?)( de conducción)?$/,function(m){return m[1]+' → en cours · '+m[2]+(m[3]?' de conduite':'')}],
 [/^Intervalo desde la jornada anterior: (.+)\. Pendiente de confirmar si fue descanso ininterrumpido\.$/,function(m){return'Intervalle depuis la journée précédente : '+m[1]+'. Reste à confirmer s’il s’agissait d’un repos ininterrompu.'}],
 [/^Tramos \((\d+)\)$/,function(m){return'Périodes ('+m[1]+')'}],
 [/^(Conducción|Pausa|Descanso|Otros trabajos|Disponibilidad) · en curso$/,function(m){return FR[m[1]]+' · en cours'}],
 [/^(\d+) jornadas? · (\d+) viajes? · (.+) gasoil$/,function(m){return m[1]+' journée(s) · '+m[2]+' trajet(s) · '+m[3]+' gazole'}],
 [/^Últ\. (.+)$/,function(m){return'Dern. '+m[1]}],
 [/^Guardado automático activo\. Historial real: (\d+) jornadas? y (\d+) movimientos?\.$/,function(m){return'Enregistrement automatique actif. Historique réel : '+m[1]+' journée(s) et '+m[2]+' opération(s).'}],
 [/^Trayectos \((\d+)\)$/,function(m){return'Trajets ('+m[1]+')'}],
 [/^Salida (.+?)(?: · Llegada (.+))?$/,function(m){return'Départ '+fecha(m[1])+(m[2]?' · Arrivée '+fecha(m[2]):'')}],
 [/^Duración del trayecto: (\d.*)$/,function(m){return'Durée du trajet : '+m[1]}],
 [/^Jornada del (.+)\.$/,function(m){var f=fecha(m[1]);return'Journée du '+f.charAt(0).toLowerCase()+f.slice(1)+'.'}],
 [/^La llegada \((.+)\) es anterior a la salida \((.+)\)\. Corrige la fecha o la hora de llegada\.$/,function(m){return'L’arrivée ('+fecha(m[1])+') est antérieure au départ ('+fecha(m[2])+'). Corrigez la date ou l’heure d’arrivée.'}],
 [/^¿Llegaste al día siguiente\? Cambiar la llegada a (.+)$/,function(m){return'Arrivé le lendemain ? Mettre l’arrivée au '+fecha(m[1])}],
 [/^Trayecto guardado · (Duración del trayecto: (.+?)|pendiente de llegada) · (kilómetros pendientes|.+ km)$/,function(m){return'Trajet enregistré · '+(m[2]?'Durée du trajet : '+m[2]:'arrivée en attente')+' · '+(m[3]==='kilómetros pendientes'?'kilomètres en attente':m[3])}],
 [/^Distancia escrita: (.+)$/,function(m){return'Distance saisie : '+m[1]}],
 [/^Distancia del trayecto: (.+?) \((cuentakilómetros|escrita a mano)\)(\. Con las dos lecturas no se usa la distancia escrita\.)?(?:\.? Atención: una lectura queda fuera de los km de la jornada \((.+) → (.+)\)\.)?$/,function(m){return'Distance du trajet : '+m[1]+' ('+(m[2]==='cuentakilómetros'?'compteur':'saisie à la main')+')'+(m[3]?'. Avec les deux relevés, la distance saisie n’est pas utilisée.':'')+(m[4]?'. Attention : un relevé est hors des km de la journée ('+m[4]+' → '+(m[5]==='en curso'?'en cours':m[5])+').':'')}],
 [/^La lectura final \((.+)\) es menor que la inicial \((.+)\)\. Revísala\.$/,function(m){return'Le relevé final ('+m[1]+') est inférieur au relevé initial ('+m[2]+'). Vérifiez-le.'}],
 [/^(.+) → (.+) · salida (.+)$/,function(m){return m[1]+' → '+m[2]+' · départ '+fecha(m[3])}],
 [/^Presupuesto de (.+):$/,function(m){return'Budget de '+fecha(m[1]).toLowerCase()+' :'}],
 [/^· Restante:$/,function(){return'· Reste :'}],
 [/^Exceso (.+)$/,function(m){return'Dépassement '+m[1]}],
 [/^(.+?)(\s)€\/día$/,function(m){return m[1]+m[2]+'€/jour'}],
 [/^(Faltante|Sobrante) (.+)$/,function(m){return(m[1]==='Faltante'?'Manque ':'Excédent ')+m[2]}],
 [/^Cuota (\d+)\/(\d+) · (.+)$/,function(m){return'Mensualité '+m[1]+'/'+m[2]+' · '+m[3]}],
 [/^Cuota (\d+) · (.+)$/,function(m){return'Mensualité '+m[1]+' · '+fecha(m[2])}],
 [/^Pagada el (.+)$/,function(m){return'Payée le '+m[1]}],
 [/^Pagado (.+) · (\d+\/\d+)$/,function(m){return'Payé '+m[1]+' · '+m[2]}],
 [/^(.+) · (\d+) mes(?:es)? · sin intereses$/,function(m){return m[1]+' · '+m[2]+' mois · sans intérêts'}],
 [/^(\d+) cuotas de (.+) y una última de (.+)$/,function(m){return m[1]+' mensualités de '+m[2]+' et une dernière de '+m[3]}],
 [/^(.+) \(provisional\)$/,function(m){return fecha(m[1])+' (provisoire)'}],
 [/^\(previsto (.+); lo gastado de más ya cuenta\)$/,function(m){return'(prévu '+m[1]+' ; le dépassement est déjà compté)'}],
 [/^Previsión de (.+)$/,function(m){return'Prévision de '+fecha(m[1]).toLowerCase()}],
 [/^Gastos previstos · (.+)$/,function(m){return'Dépenses prévues · '+fecha(m[1])}],
 [/^Comida · (.+)$/,function(m){return'Alimentation · '+fecha(m[1])}],
 [/^Desglose de (.+) · editar$/,function(m){return'Répartition de '+fecha(m[1]).toLowerCase()+' · modifier'}],
 [/^(.+) no tiene desglose propio\.$/,function(m){return fecha(m[1])+' n’a pas de répartition propre.'}],
 [/^Crear desglose de (.+)$/,function(m){return'Créer la répartition de '+fecha(m[1]).toLowerCase()}],
 [/^Presupuesto general: no se usa en (.+), que tiene su propio desglose\.$/,function(m){return'Budget général : non utilisé en '+fecha(m[1]).toLowerCase()+', qui a sa propre répartition.'}],
 [/^Cada semana recibe la parte de los (.+) que le corresponde por sus días del mes\.$/,function(m){return'Chaque semaine reçoit la part des '+m[1]+' qui lui revient selon ses jours dans le mois.'}],
 [/^↓ (.+)$/,function(m){return'↓ '+(FR[m[1]]||m[1])}],
 [/^Creador: Adama D\. S\. · ADS 360 PRO 2027 · Versión$/,function(){return'Créateur : Adama D. S. · ADS 360 PRO 2027 · Version'}]
];
var CACHE={},DONE={};
/* DONE: textos ya traducidos. Nunca se vuelven a traducir (evita bucles con el observador). */
function tr(t){if(LANG!=='fr')return t;var k=t.trim();if(!k||!/[A-Za-zÀ-ÿ]/.test(k)||DONE[k])return t;
  if(CACHE[k]!==undefined)return CACHE[k]===null?t:t.replace(k,CACHE[k]);
  var r=FR[k];if(r===undefined){for(var i=0;i<PAT.length;i++){var m=k.match(PAT[i][0]);if(m){r=PAT[i][1](m);break}}}
  if(r===undefined){var f=fecha(k);if(f!==k)r=f}
  CACHE[k]=r===undefined?null:r;if(r!==undefined)DONE[r.trim()]=1;return r===undefined?t:t.replace(k,r)}
var SKIP='script,style,svg,textarea,#printArea,[data-noi18n],.notrad';
/* Palabras con dos sentidos según dónde aparecen */
function ctx(x,v){var p=x.parentElement;if(LANG==='fr'&&p&&v.trim()==='Inicio'&&p.closest('#tabs,[data-tab]'))return v.replace('Inicio','Accueil');return null}
function trNode(n){if(n.nodeType===3){var p=n.parentElement;if(!p||p.closest(SKIP))return;var v=n.nodeValue,r=ctx(n,v)||tr(v);if(r!==v)n.nodeValue=r;return}
  if(n.nodeType!==1||n.closest(SKIP))return;
  ['placeholder','aria-label','title'].forEach(function(a){var v=n.getAttribute&&n.getAttribute(a);if(v){var r=tr(v);if(r!==v)n.setAttribute(a,r)}});
  if(n.tagName==='OPTION'&&n.value&&n.parentElement&&n.parentElement.tagName==='DATALIST')return;
  var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:function(x){return x.nodeType===1&&x.matches(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),x;
  while(x=w.nextNode()){if(x.nodeType===1){['placeholder','aria-label','title'].forEach(function(a){var v=x.getAttribute(a);if(v){var r=tr(v);if(r!==v)x.setAttribute(a,r)}})}
    else{var v=x.nodeValue,r=ctx(x,v)||tr(v);if(r!==v)x.nodeValue=r}}}
function all(){trNode(document.body);document.title=tr(document.title)}
var obs=null;
function startObs(){if(obs||LANG!=='fr')return;obs=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
    if(m.type==='characterData')trNode(m.target);else if(m.type==='attributes')trNode(m.target);else for(var j=0;j<m.addedNodes.length;j++)trNode(m.addedNodes[j])}});
  obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']})}
function setLang(l){if(l!=='es'&&l!=='fr')return;try{var c=cfg();c.lang=l;localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}
  try{if(window.ADS360_core)ADS360_core.setCfg({lang:l})}catch(e){}location.reload()}
/* Selector de idioma en Configuración */
function card(){var v=document.getElementById('v-ajustes');if(!v||document.getElementById('langCard'))return;
  var d=document.createElement('div');d.className='card';d.id='langCard';
  d.innerHTML='<div class="ch"><h2 data-noi18n>Idioma · Langue</h2></div><div class="seg3" style="grid-template-columns:repeat(2,minmax(0,1fr))" data-noi18n><button type="button" data-lang="es" aria-pressed="'+(LANG==='es')+'">Español</button><button type="button" data-lang="fr" aria-pressed="'+(LANG==='fr')+'">Français</button></div>'+
    '<p class="hint" data-noi18n>'+(LANG==='fr'?'Les documents pour l’entreprise et les messages vocaux restent en espagnol.':'Los documentos para la empresa y los mensajes de voz se mantienen en español.')+'</p>';
  d.addEventListener('click',function(e){var b=e.target.closest('[data-lang]');if(b&&b.getAttribute('data-lang')!==LANG)setLang(b.getAttribute('data-lang'))});
  var after=document.getElementById('pwaCard');if(after&&after.parentNode===v)v.insertBefore(d,after.nextSibling);else v.appendChild(d)}
function init(){document.documentElement.lang=LANG;card();if(LANG==='fr'){all();startObs()}}
window.ADS360_i18n={lang:function(){return LANG},set:setLang,t:tr,dict:FR};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
