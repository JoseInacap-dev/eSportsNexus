# Bitácora de Ingeniería y Uso de Inteligencia Artificial (`BITACORA_IA.md`)

**Proyecto:** NEXUS Esports Manager  
**Stack:** Django 6.1 + Django REST Framework + SimpleJWT + PostgreSQL + Docker + Render.com + React JS (Vite)  

---

## 1. Transcripción de Prompts Utilizados

### Fase 1: Arquitectura de Datos, Backend Django y Plantillas Base

#### Prompt 1 — Diseño ORM y apps modulares
> "hola, necesitamos hacer una plataforma web fullstack en Django para gestionar equipos competitivos de esports (tipo Valorant, LoL, CS2, etc.) con Bootstrap 5, HTML5, CSS3 y Django REST Framework, sin usar React ni nada de eso, todo con Django Templates. Eso si, primero empieza solo con el diseño de los modelos y la estructura de la base de datos en SQLite pensando en que sea escalable, separando en apps: accounts (usuarios y membresias por organizacion), organizations (juegos, roles de juego, organizaciones y equipos), players (jugadores e historial de asignaciones a equipos), staff (cuerpo tecnico y asignaciones), matches (partidos, mapas y estadisticas dinamicas por juego tanto de jugador como de equipo) y training (sesiones de entrenamiento y asistencia). Ponle todas las validaciones y constraints necesarias para no duplicar datos."

#### Prompt 2 — Conexión Backend/Frontend, API REST y Permisos
> "dale, ahora conecta todo el backend con el frontend usando herencia obligatoria desde un templates/base.html y el diseño oscuro con sidebar en static/css/styles.css. Necesito las rutas bien separadas entre las paginas HTML (/, /equipos/, /jugadores/, /partidos/, /entrenamientos/, /configuracion/, /cuenta/login/, /cuenta/registro/) y la API REST bajo /api/. Asegurate de que los permisos funcionen segun la membresia de cada usuario en la organizacion, para que nadie pueda editar equipos o partidos de una organizacion que no le corresponde."

#### Prompt 3 — Limpieza visual de plantillas
> "todo bien, pero hazle unos ajustes visuales a las plantillas: cambia el nombre de la pagina en base.html y en las vistas de login y registro para que diga NEXUS Esports limpio, sin repetir titulos de mas en los templates hijos, y tambien limpia las lineas sobrantes del footer en base.html para que quede mas minimalista."

#### Prompt 4 — Datos semilla y seguridad en registro
> "al iniciar la pagina casi no hay datos para probar y hay cosas entre apartados que les falta conectarse bien. Hazme un comando o script para poblar la base de datos con organizaciones, equipos, jugadores, staff, partidos y entrenamientos de prueba, y arregla la vista de registro (SignUpView) en accounts/views.py para que cuando alguien se registre cree un usuario normal estandar sin permisos de administrador, y que los roles los asigne el admin."

#### Prompt 5 — Logos, tipos de jugador, asignaciones y marcador en vivo
> "necesitamos mejorar varias cosas de como funcionan los equipos, jugadores y partidos: 1. En organizaciones agrega soporte para subir logo (validando que solo deje subir imagenes PNG) o poner logo_url, y arma las vistas completas de /organizaciones/ (lista, detalle, crear y editar). 2. En jugadores agrega el campo player_type (jugador, entrenador, analista, manager), quita el numero de camiseta que no sirve en esports, y valida que un jugador solo pueda tener un equipo activo a la vez y que solo haya un capitan activo por equipo. Tambien agrega las vistas para asignar un jugador desde el detalle del equipo (dejando elegir uno libre o crear uno nuevo ahi mismo) o desde el jugador, y un boton para darle de baja poniendo la fecha de salida. 3. En partidos quita el campo de texto de rival libre y haz que away_team sea obligatorio eligiendo otro equipo registrado del mismo juego, agrega el estado En vivo (live), y que al crear el partido no se ponga el resultado ahi, sino en la vista de detalle del partido con un panel interactivo (+ y -) que actualice el marcador en vivo sin recargar la pagina."

#### Prompt 6 — Logos por equipo, Postman y autenticación de API
> "agrega tambien la opcion de subirle logo e imagen propia a cada equipo (Team.logo y slug), actualiza las tarjetas y detalles de equipos y jugadores para que muestren su escudo o el de su organizacion, y genera una coleccion completa de Postman en la carpeta postman/ con todas las peticiones de la API ordenadas por carpetas (Autenticacion, Organizaciones y Equipos, Jugadores, Staff, Partidos y Estadisticas, Entrenamientos, Usuarios y Membresias). Aparte, agrega una clase de autenticacion en core/authentication.py para poder pasar el token por parametro en la URL (?token=) y probar los endpoints mas rapido."

#### Prompt 7 — Torneos, brackets SVG, Flatpickr y ordenamiento
> "ahora necesitamos agregar un apartado completo de Torneos (/torneos/) en el menu lateral y quitar el dashboard viejo de estadisticas. Un torneo tiene nombre, juego, formato (Suizo, Eliminacion simple, Eliminacion doble, Round Robin, Grupos + Playoffs), cantidad de participantes, cantidad de grupos, imagen y fechas. Solo el staff o superadmin puede crear, editar o borrar torneos. Al crear o editar un torneo que salga una grilla de checkboxes (TeamCheckboxGrid) que filtre dinamicamente los equipos segun el juego seleccionado, y agrega una pantalla de gestionar participantes (/torneos/<id>/participantes/) para ajustar el grupo y seed de cada equipo. En el detalle del torneo tiene que dibujarse el cuadro/bracket real con lineas SVG (tanto llave simple como doble eliminacion con llave superior e inferior), las tablas de grupos y la tabla de posiciones calculadas con los partidos finalizados del torneo. Tambien ponle Flatpickr en español (dd/mm/yyyy) a todas las fechas de la app y agrega ordenamiento por columnas en la tabla de jugadores."

#### Prompt 8 — Saneamiento de credenciales y limpieza
> "haz una limpieza del repositorio antes de entregar: borra la carpeta templates_beta/ con las maquetas viejas, sanea las credenciales rotando la clave del admin, quita tokens hardcodeados del environment de Postman y elimina cualquier atajo inseguro en la autenticacion de la API dejando solo tokens validos de la base de datos. Tambien mejora los selectores de equipos en la gestion de participantes del torneo (TeamChoiceSelect) y las tablas de partidos y torneos para que muestren en miniatura el logo del equipo o de su organizacion al seleccionarlos y listarlos."

#### Prompt 9 — Exportación a Fixtures JSON y documentación
> "por ultimo, para que cualquiera que clone el repositorio tenga exactamente la misma base de datos con los 13 juegos, los 16 equipos de Valorant y LoL con sus plantillas completas, logos, torneos y partidos sin tener que correr scripts manuales, exporta toda la base de datos limpia a archivos JSON dentro de fixtures/ (organizations.json, users.json, players.json, staff.json, tournaments.json, tournament_participants.json, matches.json y training.json), elimina los comandos antiguos de seed_esports.py, seed_games.py y seed_val_lol.py, y actualiza el README.md con el comando python manage.py loaddata exacto y las credenciales del admin."

### Fase 2: Migración a PostgreSQL, Docker, Render.com y Frontend React JS

#### Prompt 10 — Evaluación de motor de base de datos (MySQL vs PostgreSQL)
> "como se puede cambiar todo esto a mysql? ... es mas facil pasarlo a mysql o postgresql?"

#### Prompt 11 — Contenedorización en Docker y despliegue en Render.com
> "es que quiero ocupar docker, quiero subir un solo docker que suba el backend, con la base de datos y el front end ... ayudame a rellenar [el formulario de Render]"

#### Prompt 12 — SPA desacoplada en React JS con JWT y CORS manteniendo la estética NEXUS
> "esta es la bitacora, y arregla lo del frontend react JS, por favor, y claro, que no cambie nada de lo visual, por favor"

---

## 2. Bitácora de Errores, Alucinaciones y Depuración

| # | Problema / Error Detectado | Causa Raíz | Cómo lo Diagnosticó y Solucionó el Equipo |
|---|---|---|---|
| 1 | **Incompatibilidad de `UniqueConstraint` condicionales en MySQL (`models.W036`)** | Al evaluar migrar de SQLite a MySQL, se verificó en `django.db.backends.mysql.features` que `supports_partial_indexes = False`, por lo que MySQL omite las 3 restricciones condicionales de `PlayerTeamAssignment` y `TeamStaffAssignment` y hace fallar 4 tests de `IntegrityError`. | Se descartó MySQL y se seleccionó **PostgreSQL** (`supports_partial_indexes = True`, `supports_order_by_nulls_modifier = True`), logrando 100% de compatibilidad sin alterar modelos ni tests. |
| 2 | **Error `ModuleNotFoundError: No module named 'dj_database_url'`** | Tras integrar el soporte de Render (`dj_database_url.config` y `whitenoise`), el entorno Python local no tenía instaladas las nuevas dependencias de `requirements.txt`. | Se ejecutó `pip install -r requirements.txt` y se verificó `python manage.py check` con 0 advertencias. |
| 3 | **Secuencias de PostgreSQL desfasadas tras `loaddata`** | Al cargar fixtures JSON con claves primarias explícitas en PostgreSQL, los contadores `SERIAL`/`IDENTITY` no avanzan automáticamente y provocan `IntegrityError` al insertar nuevos registros. | Se incorporó `_reset_sequences()` en `core/management/commands/seed_data.py` usando `connection.ops.sequence_reset_sql(...)` para sincronizar automáticamente todas las secuencias tras el seed. |
| 4 | **Rutas rotas de logos locales tras limpiar archivos sin seguimiento** | Al ejecutar `git clean -fd media/organizations/logos/`, los registros antiguos de `db.sqlite3` apuntaban a nombres previos (`LBF.jpg`, `bilibili.png`) reemplazados por los logos normalizados en Git. | Se ejecutó `python manage.py fix_logos`, reasignando automáticamente las 28 organizaciones a los archivos vigentes rastreados en `media/organizations/logos/` y `fixtures/logo_map.json`. |
| 5 | **Bloqueo de autenticación y CORS al desacoplar React JS** | La API DRF tenía `IsAuthenticated` por defecto y no contaba con cabeceras CORS ni autenticación JWT para clientes SPA en otro origen (Render Static Site / `localhost:5173`). | Se instaló y configuró `django-cors-headers` en `MIDDLEWARE` y `djangorestframework-simplejwt` (`/api/token/` y `/api/token/refresh/`), manteniendo intactas las rutas HTML existentes. |
| 6 | **Fin de línea CRLF en scripts `.sh` al construir Docker desde Windows** | En Windows, los scripts `entrypoint.sh` pueden guardarse con `\r\n`, provocando errores de ejecución en contenedores Linux. | Se añadió `.gitattributes` (`*.sh text eol=lf`) y `sed -i 's/\r$//' /app/entrypoint.sh` en el `Dockerfile`. |

---

## 3. Refactorización Aplicada

1. **Seguridad y credenciales (`Prompt 8` y `Módulo 2`):**
   - *Sugerencia inicial:* Atajo `?auth=admin` para pruebas rápidas en Postman y `DEBUG = True` fijo en `config/settings.py`.
   - *Solución final adoptada:* Se eliminó todo atajo inseguro, se rotó la contraseña del admin, se configuró `DEBUG`, `DJANGO_SECRET_KEY`, `DATABASE_URL` y `CORS_ALLOWED_ORIGINS` exclusivamente por variables de entorno, y se añadió autenticación formal **JWT (`Authorization: Bearer <token>`)** para la SPA en React.

2. **Infraestructura Docker (`Dockerfile` y `entrypoint.sh`):**
   - *Sugerencia inicial:* Imagen simple de una sola etapa o servicio Python sin contenedor.
   - *Solución final adoptada:* `Dockerfile` **multi-stage** (`builder` + `runtime`) con entorno virtual aislado `/opt/venv`, `collectstatic` en tiempo de build, `HEALTHCHECK`, usuario sin privilegios (`appuser`) con `gosu`, soporte dual para **Managed Database externa vía `DATABASE_URL`** (Render PostgreSQL) y PostgreSQL embebido como respaldo si no se define `DATABASE_URL`, servido con **Gunicorn**.

3. **Frontend React JS sin romper la estética existente (`frontend/`):**
   - *Sugerencia inicial:* Reescribir el diseño visual desde cero en React.
   - *Solución final adoptada:* Se creó la SPA desacoplada en `frontend/` (Vite + React 18) reutilizando exactamente la hoja de estilos oficial `static/css/styles.css` (`#0B0D12`, `#121620`, `#171B26`, acento `#A3FF12`), Bootstrap 5 y Bootstrap Icons, manteniendo intactas las plantillas Django existentes y ofreciendo CRUD en vivo contra `/api/` con `useState`, `useEffect`, spinners, alertas y modales de confirmación.

---

## 4. Justificación de Arquitectura y Flujo de Datos

```text
[ Navegador del Usuario ]
          │
          ▼
[ Frontend React JS (SPA - Vite / Static Site) ]
  • Componentes modulares: Layout, StatCard, DataTable, EntityModalForm, ConfirmModal, AlertBanner, LoadingSpinner
  • Hooks nativos: useState, useEffect, useCallback, useMemo
  • Autenticación JWT: POST /api/token/ -> guarda access/refresh -> envía Authorization: Bearer <token>
          │  (HTTP JSON asíncrono vía fetch + CORS)
          ▼
[ Backend Django 6.1 + DRF en Docker (Render Web Service + Gunicorn) ]
  • Validación de permisos por organización, serializers y reglas de negocio
  • Respuestas JSON estandarizadas (200, 201, 204, 400, 401, 403, 404, 500)
          │  (psycopg 3 + dj-database-url vía DATABASE_URL)
          ▼
[ PostgreSQL Gestionado en Render (Managed Database) ]
  • Integridad referencial (ForeignKey, OneToOneField, UniqueConstraint parciales y CheckConstraint)
  • Datos iniciales cargados de forma idempotente vía fixtures JSON + seed_data + fix_logos
```

- **Por qué PostgreSQL:** Soporta de forma nativa índices únicos parciales (`UniqueConstraint` con `condition=Q(...)`), `CheckConstraint` y `ORDER BY ... NULLS LAST`, indispensables para las reglas competitivas de NEXUS (un equipo activo por jugador y un capitán activo por equipo).
- **Por qué Docker + Gunicorn + WhiteNoise:** Garantiza paridad entre desarrollo local y producción en Render.com con un servidor WSGI productivo y entrega eficiente de estáticos.
- **Por qué React JS desacoplado + JWT:** Separa completamente la capa de presentación cliente (desplegable en cualquier Static Site SaaS como Render Static Site, Vercel o Netlify) de la lógica de negocio y persistencia del backend Django REST.
