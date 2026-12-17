---
title: CRM TIBS - Tablero Kanban & Pipeline Comercial
tags:
  - "#proyecto"
  - "#pipeline"
  - "#kanban"
  - "#dnd-kit"
  - "#ventas"
  - "#react-confetti"
  - "#arquitectura-modular"
  - "#tanstack-table"
  - "#yup"
date: 2026-10-08
status: produccion
---

# 📊 CRM TIBS — Tablero Kanban & Pipeline Comercial

Este documento analiza el **embudo comercial (Pipeline)** de **CRM TIBS App**, su arquitectura modular bajo `src/features/pipeline/` (alineada con `src/features/activities/`, `src/features/crm/` y `src/features/conversations/`), el tablero Drag & Drop con [`@dnd-kit`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/hooks/usePipeline.ts), la validación con **Yup**, la tabla en `PipelineBoard.tsx` (`Table`), la animación celebratoria y los WebSockets (`/pipelines`).

---

## 🏗️ Arquitectura Modular del Módulo de Pipeline (`src/features/pipeline/`)

```
src/features/pipeline/
├── index.ts                                 # Exportador barril principal
├── pages/
│   └── PipelinePage.tsx                     # Orquestador maestro del módulo (Toolbar, Kanban/Lista y modales)
│
├── components/
│   ├── PipelineToolbar.tsx                  # UnifiedSearchBar, filtros (ejecutivo, contacto, canal, fechas), vistas y PDF/CSV
│   ├── PipelineKanban.tsx                   # Vista general Kanban con SortableContext horizontal y scroll
│   ├── PipelineColumn.tsx                   # Columna individual Kanban con métricas acumuladas, semáforo de días y colapso
│   ├── OpportunityCard.tsx                  # Tarjeta arrastrable con monto, moneda, ejecutivo, canal y menú contextual
│   ├── Popover.tsx                          # Popover flotante con detalles rápidos de la oportunidad
│   ├── PipelineBoard.tsx                    # Vista tabular TanStack Table (@tanstack/react-table variante 'cards') con paginación
│   ├── PipelineModals.tsx                   # Gestor centralizado de modales y drawers
│   ├── OpportunityForm.tsx                  # Formulario validado con Yup, ejecutivos activos (resolveAssigneeOption) y productos
│   ├── FilesTab.tsx                         # Archivos adjuntos del trato con subida, preview y descarga
│   ├── InteractionsTab.tsx                  # Historial y notas del trato con creación reactiva y búsqueda
│   ├── OpportunityChannelBadge.tsx          # Badge del canal de origen (whatsapp, facebook, instagram, webchat, manual)
│   ├── OpportunityHistoryTable.tsx          # Tabla de historial de cambios
│   ├── PipelineStagesSettings.tsx           # Configuración de etapas (ordenamiento, límites, colores, tipo)
│   └── PipelineCustomFilterModal.tsx        # Modal multi-regla para consultas avanzadas combinadas (AND / OR)
│
├── hooks/
│   └── usePipeline.ts                       # Orquestador de socket (/pipelines), REST, sensores DnD, filtros y CRUD
│
└── schemas/
    └── pipeline.schema.ts                   # Esquemas Yup (opportunityValidationSchema, stageValidationSchema), tipos y filtros
```

## 🔄 Máquina de Estados del Flujo Comercial

```mermaid
stateDiagram-v2
    [*] --> Prospecto: Oportunidad creada (Etapa inicial)
    Prospecto --> Contactado: Llamada / Actividad
    Contactado --> Propuesta: Cotización enviada
    Propuesta --> Negociacion: Ajustes de precio / alcance

    state Negociacion {
        [*] --> RevisionTerminos
        RevisionTerminos --> AprobacionCliente
    }

    Negociacion --> Ganada: Arrastre a etapa Ganada (stage_type: 1)
    Negociacion --> Perdida: Arrastre a etapa Perdida (stage_type: 2)
    Propuesta --> Perdida: Rechazo de propuesta

    state Ganada {
        [*] --> DisparoConfeti: Dispara react-confetti-boom 🎉
        DisparoConfeti --> TratoCerrado
    }

    Ganada --> [*]
    Perdida --> [*]
```

---

## 🎯 1. Arquitectura de Arrastre y Soltado con `@dnd-kit`

En [`usePipeline.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/hooks/usePipeline.ts), se configuran los sensores de interacción optimizados tanto para mouse como para pantallas táctiles móviles:

```typescript
const sensors = useSensors(
  useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
);
```

* **`distance: 5`**: Evita que un simple clic de edición se interprete como arrastre.
* **`delay: 250` en Touch**: Permite scroll vertical en dispositivos táctiles sin mover tarjetas por accidente.

---

## 🏆 2. Etapas Semánticas y Animación Celebratoria

1. **`stage_type: 0` (Abierta / En Proceso):** Etapa comercial viva contabilizada en el pronóstico.
2. **`stage_type: 1` (Ganada / Cierre Exitoso):** Al soltar una tarjeta aquí, se dispara [`react-confetti-boom`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/package.json).
3. **`stage_type: 2` (Perdida / Cierre Perdido):** Mueve la oportunidad fuera del flujo activo.

---

## 🎛️ 3. Modos de Vista y Persistencia de Preferencias

* **Vista Kanban (`viewMode === 'kanban'`):** Columnas paralelas con scroll horizontal y colapso (`foldedStageIds`).
* **Vista Tabla / Lista (`viewMode === 'list'`):** Vista tabular en [`PipelineBoard.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineBoard.tsx) construida sobre [`Table`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Table/) (variante `cards`) con ordenamiento, acordeón responsive en móvil y paginación.
* Persistencia en `localStorage` (`pipeline_view_mode`, `pipeline_folded_stages`) y URL (`?view=kanban` / `?view=list`).

---

## ✅ 4. Validación Declarativa con Yup & Formulario Reactivo (`OpportunityForm.tsx`)

En [`pipeline.schema.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/schemas/pipeline.schema.ts) y [`OpportunityForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/OpportunityForm.tsx):
* **`opportunityValidationSchema`:** Audita nombre del proyecto, descripción, vinculación empresa/contacto, `ejecutivo_id`, Línea de Negocio, Tipo de Entrega, moneda/tipo de cambio e importes.
* **Ejecutivos Activos y Dueño Inactivo Existente:** Carga ejecutivos activos con `getActiveUsers()` tanto para el selector principal como para `<ContactModal>`. Si una oportunidad existente pertenece a un usuario inactivo, [`resolveAssigneeOption`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/usersFilterHelpers.ts) muestra al usuario original (`"<nombre> (Inactivo)"`) sin contaminar la lista de opciones ni forzar cambio de propietario al editar otros campos.
* **Validación inline `touched` / `handleBlur`:** Los toasts quedan reservados para respuestas HTTP.

---

## 📄 5. Motor de Filtros y Exportación a PDF/CSV

[`usePipeline.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/hooks/usePipeline.ts) carga usuarios activos (`getActiveUsers()`) para el filtro rápido de ejecutivos y las reglas personalizadas de [`PipelineCustomFilterModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineCustomFilterModal.tsx):
* Los ejecutivos solo ven usuarios activos en el filtro.
* Los administradores ven usuarios activos + la opción agregada `"Usuarios inactivos"` (`INACTIVE_USERS_FILTER_VALUE` vía `isAssignedToInactiveUser`), compatible también con las reglas `ejecutivo_id` `eq`/`neq`.
* **PDF y CSV:** Generación de reportes ejecutivos con `jspdf`, `jspdf-autotable` y CSV con BOM UTF-8.

---

## ⚡ 6. Conexión WebSocket Resiliente (`/pipelines`)

* Conexión con `createAppSocket({ namespace: 'pipelines', query: { tenantSchema } })`, evento `set_tenant` y escucha de `opportunityCreated`, `opportunityUpdated`, `opportunityDeleted` y `pipelineUpdated`.

---

## 🧩 7. Componentes Compartidos Utilizados (`src/shared/components/`)

* [`Button`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Button.tsx), [`Input`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Input.tsx), [`Select`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Select.tsx), [`Badge`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Badge.tsx), [`Modal`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Modal.tsx), [`ConfirmModal`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/ConfirmModal.tsx), [`Notification`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Notification.tsx), [`useKanbanScroll`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useKanbanScroll.ts) y [`KanbanScrollControls`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/KanbanScrollControls.tsx).

---

## 8. Filtro y Trazabilidad por Canal de Origen (`canal_origen`)

* **Canales soportados:** `whatsapp`, `instagram`, `facebook`, `webchat`, `manual`.
* **Filtro en `PipelineToolbar`:** Integrado dentro de `UnifiedSearchBar`.
* **Componente `OpportunityChannelBadge`:** Renderizado en tarjetas Kanban y vista tabular.

---

## 🔗 Enlaces Relacionados
* [[CRM TIBS APP]] — Hub Maestro.
* [[CRM TIBS - Modulo de Clientes, Empresas & CRM]] — Datos de contactos y cuentas vinculadas.
* [[CRM TIBS - Calendario FullCalendar & Actividades]] — Actividades y citas vinculadas a oportunidades.
* [[CRM TIBS - Cotizaciones PDF & Modulo de Productos]] — Cotizaciones y precios que nutren el monto del trato.
* [[CRM TIBS - Dashboard, Analitica & Reportes]] — Métricas agregadas de conversión y embudo.
* [[Catalogo de Componentes y Vistas]] — Vistas y componentes del frontend.
* [[Matriz de Servicios y Hooks API]] — Servicios REST y WebSocket de oportunidades.
