# Mantenimiento perfectivo

## Diagnóstico

`GET /stats` hacía tres consultas SQL consecutivas y dejaba fuera los eventos de `query_events`. Con un registro de creación, uno de actualización, uno de eliminación y dos de consulta, el código base devuelve un total de 3 y omite el campo `query`.

## Intervención y justificación

[`EventsService.getStats()`](epn-event-manager/src/modules/events/events.service.ts) reúne los cuatro conteos en una sola sentencia SQL. La mejora reduce de tres a una las ejecuciones de SQL por solicitud y añade al reporte el número de consultas. Las cuatro tablas del taller siguen siendo la fuente de los datos. La ruta y los campos existentes se conservan, y `total` pasa a representar las cuatro operaciones.

Es mantenimiento perfectivo porque mejora un reporte existente en dos aspectos observables: el número de sentencias ejecutadas y la cobertura de las estadísticas. La reducción de sentencias no equivale a una medición de latencia.

## Verificación y sustentación

Desde `epn-event-manager`, ejecutar `npm run test:e2e -- --runInBand stats.e2e-spec.ts`. La prueba usa SQLite en memoria, verifica los conteos en cero y comprueba el total de 5 con los datos descritos arriba. Inserta el registro de eliminación directamente para que el resultado del reporte se pueda verificar desde la rama perfectiva por sí sola.

Para la prueba de vida con el repositorio integrado, realiza las operaciones de crear, consultar, editar y eliminar en tu CRUD personal. Cada operación debe enviar su evento al Event Manager mediante `POST /events`. Muestra en `GET /events/source/<origen>` que llegaron los eventos de tu aplicación, y compara `GET /stats` antes y después de realizar las operaciones para ver cómo aumentan los contadores.
