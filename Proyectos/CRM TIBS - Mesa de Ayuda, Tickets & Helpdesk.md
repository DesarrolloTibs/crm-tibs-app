---
title: CRM TIBS - Mesa de Ayuda, Tickets & Helpdesk
tags:
  - "#proyecto"
  - "#helpdesk"
  - "#soporte"
  - "#tickets"
  - "#sla"
  - "#dnd-kit"
date: 2026-09-08
status: produccion
---

# 🎫 CRM TIBS — Mesa de Ayuda, Tickets & Helpdesk

Este documento describe la arquitectura y flujos operativos de la **Mesa de Ayuda (Helpdesk)** en **CRM TIBS App**, abarcando el tablero Kanban de incidencias con [`@dnd-kit`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/hooks/useHelpdesk.ts), la matriz de prioridades, notas técnicas internas/públicas, cálculo de envejecimiento en etapa (SLAs) y conversión de tickets a oportunidades comerciales.

---

## 🔄 Ciclo de Vida del Ticket de Soporte

```mermaid
flowchart TD
    subgraph Origen ["📥 Canales de Ingreso"]
        Portal["🌐 Portal Público (/support)"]
        Agente["👨‍💼 Creación Manual por Ejecutivo"]
        Chat["💬 Escalado desde Chat Omnicanal"]
    end

    subgraph FlujoKanban ["📋 Etapas de Resolución (Kanban)"]
        Nuevo["1. Nuevo / Abierto<br/>(Calcula Días en Etapa)"]
        Diagnostico["2. En Diagnóstico / Progreso"]
        Esperando["3. En Espera de Cliente"]
        Resuelto["4. Resuelto / Cerrado"]
    end

    subgraph Escalado ["🚀 Acciones Especiales"]
        NotasInternas["🔒 Notas Internas (Privadas para Técnicos)"]
        NotasPublicas["📢 Respuestas al Cliente (Notificación)"]
        ConvertirOportunidad["💰 Conversión a Oportunidad Comercial"]
        CronSLA["⏰ Cron de SLAs y Alertas Automáticas"]
    end

    Portal --> Nuevo
    Agente --> Nuevo
    Chat --> Nuevo

    Nuevo --> Diagnostico
    Diagnostico --> Esperando
    Esperando --> Diagnostico
    Diagnostico --> Resuelto

    Diagnostico -.-> NotasInternas
    Diagnostico -.-> NotasPublicas
    Diagnostico -.-> ConvertirOportunidad
    Nuevo -.-> CronSLA

    classDef in fill:#1e40af,stroke:#60a5fa,color:#fff;
    classDef stage fill:#0f766e,stroke:#2dd4bf,color:#fff;
    classDef act fill:#701a75,stroke:#d946ef,color:#fff;

    class Portal,Agente,Chat in;
    class Nuevo,Diagnostico,Esperando,Resuelto stage;
    class NotasInternas,NotasPublicas,ConvertirOportunidad,CronSLA act;
```

---

## 🎛️ 1. Tablero Kanban y Sensores Drag & Drop

Al igual que en el módulo de ventas, [`useHelpdesk.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/hooks/useHelpdesk.ts) implementa [`@dnd-kit/core`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/package.json) con sensores de tolerancia (`PointerSensor` y `TouchSensor`) para su tablero Kanban, complementado por su vista de lista homologada:

* **Visualización en Tiempo Real (Kanban):** Al mover un ticket entre columnas, se dispara `updateTicket(ticketId, { stage_id })`, actualizando de inmediato la etapa de soporte.
* **Cálculo de Días en Etapa:** Cada tarjeta [`TicketCard.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketCard.tsx) calcula el tiempo transcurrido desde la última transición, advirtiendo visualmente si un caso ha superado el umbral tolerable de inactividad.
* **Vista de Lista Homologada ([`TicketsListTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketsListTable.tsx)):** Construida sobre el componente compartido `Table` (`@tanstack/react-table` con variante `cards` por defecto o `flat`), integrando ordenamiento interactivo multivariable (folio, cliente, fecha de apertura, severidad y semáforo de días en etapa), semáforo SLA dinámico contra `intmaxdays`, alerta de tickets desatendidos (>24h sin responsable), estrellas de prioridad, acordeón móvil de detalles y paginación desacoplada.

## 🚦 2. Matriz de Prioridades y Severidad

Los tickets se clasifican mediante un esquema visual de cuatro niveles:
1. **Urgente (Rojo Intenso):** Fallas críticas que detienen la operación del cliente. Requieren atención inmediata.
2. **Alta (Ámbar / Naranja):** Degeneración de servicios principales sin bloqueo total.
3. **Media (Azul):** Consultas operativas y solicitudes de configuración.
4. **Baja (Gris / Pizarra):** Sugerencias o mejoras no críticas.

---

## 💬 3. Interacciones, Asignación Segura y Notas

En el modal de inspección [`TicketDetail.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketDetail.tsx) y su pestaña [`TicketInteractionsTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketInteractionsTab.tsx):
* **Asignación de Agentes:** Carga únicamente agentes activos con `getActiveUsers()`. Cuando se edita un ticket que ya tenía asignado a un usuario inactivo, utiliza [`resolveAssigneeOption`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/usersFilterHelpers.ts) para mostrar en el selector el usuario inactivo originalmente guardado (`"<nombre> (Inactivo)"`) sin contaminar el menú de opciones y permitiendo editar otros campos sin reasignar a la fuerza.
* **Notas Públicas:** Mensajes dirigidos al solicitante que pueden disparar correos o avisos en el portal `/support`.
* **Notas Internas (Privadas):** Comentarios confidenciales entre ingenieros de soporte para diagnóstico técnico (análisis de logs, reproducciones de bugs) no visibles para el usuario final.

---

## 💰 4. Conversión a Oportunidad Comercial

Frecuentemente, una consulta técnica revela una necesidad de contratación de licencias adicionales o consultoría especializada.
* El hook [`useHelpdesk.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/hooks/useHelpdesk.ts) expone la acción `handleConvertToOpportunity`.
* Toma los datos de la empresa, contacto y título de la incidencia, e invoca `createOpportunity` de [`opportunitiesService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/opportunitiesService.ts), sembrando el nuevo prospecto en la primera etapa del Pipeline comercial de forma instantánea.

---

## ⏰ 5. Automatización de SLAs con Helpdesk Cron

En [`helpdeskCronService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/helpdeskCronService.ts) y [`AutomaticNotificationsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AutomaticNotifications/AutomaticNotificationsPage.tsx), se configuran los parámetros del cron de fondo:
* Horarios de evaluación de SLAs.
* Días máximos permitidos antes de escalar un ticket a un supervisor.
* Alertas preventivas vía correo electrónico a los ejecutivos asignados.

---

## 🔗 Enlaces Relacionados
* [[CRM TIBS APP]] — Hub Maestro.
* [[CRM TIBS - Tablero Kanban & Pipeline Comercial]] — Destino de tickets convertidos a venta.
* [[CRM TIBS - Modulo de Clientes, Empresas & CRM]] — Contactos y empresas que originan tickets.
* [[CRM TIBS - Dashboard, Analitica & Reportes]] — Métricas agregadas de soporte y SLAs.

---

## 🖱️ Navegación y Desplazamiento Horizontal con Mouse en el Tablero Kanban
Al igual que en el embudo comercial, el tablero de Mesa de Ayuda integra el hook [`useKanbanScroll`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useKanbanScroll.ts) y los controles [`KanbanScrollControls`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/KanbanScrollControls.tsx):
* **Scroll vertical nativo con rueda del mouse:** No intercepta la rueda del ratón para permitir desplazamiento vertical estándar en la pantalla y tarjetas.
* **Scrollbar interactiva (`.kanban-scrollbar`):** Visualización de barra de desplazamiento estilizada de 10px en lugar de `hide-scrollbar`.
* **Botones flotantes de avance/retroceso:** Chevrons circulares a los extremos del tablero para avanzar etapa por etapa con un solo clic.
