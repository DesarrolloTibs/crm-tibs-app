---
title: Catálogo de Componentes y Vistas Frontend
tags:
  - '#indices-ai'
  - '#componentes'
  - '#ui-ux'
  - '#react'
  - '#tanstack-table'
date: 2026-10-01
status: produccion
---

# 🧩 Catálogo de Componentes y Vistas Frontend

Este documento compendia la totalidad de vistas y componentes modulares que conforman la interfaz de usuario de **CRM TIBS App**, organizados por dominio funcional bajo `src/features/`, `src/shared/` y `src/app/`, junto con la suite compartida de tablas (`Table`).

---

## 📄 1. Vistas y Páginas Principales (`src/features/*/pages/`)

| Vista / Archivo | Ruta | Nivel de Acceso | Responsabilidad Funcional |
| :--- | :--- | :--- | :--- |
| [`LoginPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/auth/pages/LoginPage.tsx) | `/login` | Público | Autenticación de usuarios por email/contraseña, renderizado de fondo visual e inicio de sesión. |
| [`SupportTicketPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/pages/SupportTicketPage.tsx) | `/support` | Público | Portal abierto de autoservicio para consulta y registro directo de tickets de clientes. |
| [`ForgotPasswordPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/auth/pages/ForgotPasswordPage.tsx) | `/forgot-password` | Público | Solicitud de restablecimiento de contraseña vía correo electrónico institucional. |
| [`ResetPasswordPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/auth/pages/ResetPasswordPage.tsx) | `/reset-password` | Público | Ingreso de nueva contraseña mediante token temporal recibido por correo. |
| [`DashboardPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/dashboard/pages/DashboardPage.tsx) | `/dashboard` | Protegido | Central analítica con KPIs comerciales y de soporte, gráficos interactivos y exportación a PDF. |
| [`ClientsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/ClientsPage.tsx) | `/companies`, `/clients` | Protegido | Directorio unificado de cuentas B2B (`defaultTab="companies"`) y contactos particulares (`contacts`), filtros e importación/edición. |
| [`ProductsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/products/pages/ProductsPage.tsx) | `/products` | Protegido | Catálogo de productos y servicios ofertados, lista de precios, fichas técnicas y notas para IA. |
| [`PipelinePage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/pages/PipelinePage.tsx) | `/pipeline` | Protegido | Tablero Kanban comercial y vista de lista, Drag & Drop (`@dnd-kit`) y filtros avanzados. |
| [`HelpdeskPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/pages/HelpdeskPage.tsx) | `/helpdesk` | Protegido | Mesa de soporte y atención técnica con flujo Kanban de etapas, prioridades y bitácora de mensajes. |
| [`ConversationsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/pages/ConversationsPage.tsx) | `/conversations` | Protegido | Consola de mensajería omnicanal en tiempo real (WhatsApp, redes sociales y chat web) con WebSocket. |
| [`ActivitiesPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/ActivitiesPage.tsx) | `/activities` | Protegido | Calendario operativo con FullCalendar (`@fullcalendar/react`), tabla y agenda comercial. |
| [`ExpensesPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/expenses/pages/ExpensesPage.tsx) | `/expenses` | Protegido | Registro y control de gastos corporativos, subida y descarga de comprobantes / facturas. |
| [`UsersPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/users/pages/UsersPage.tsx) | `/users` | Protegido (Admin) | Administración de usuarios, asignación de roles RBAC, activación/desactivación y avatar. |
| [`SettingsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/SettingsPage.tsx) | `/settings` | Protegido | Centro global de configuración: empresa, canales, calendarios externos, catálogos, credenciales IA y tenants. |

---

## 📦 2. Componentes por Dominio Funcional

### 2.1 Tablero Comercial y Pipeline (`src/features/pipeline/`)

- [`PipelinePage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/pages/PipelinePage.tsx) — Orquestador maestro del módulo con integración directa de `usePipeline()`, conmutador de vistas (Kanban vs Lista/Tabla), sincronización en tiempo real vía Socket.IO (`/pipelines`) y confeti reactivo.
- [`PipelineToolbar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineToolbar.tsx) — Barra superior con búsqueda unificada (`UnifiedSearchBar`), filtros rápidos por contacto/ejecutivo/canal, selector de vista y exportación PDF/CSV.
- [`PipelineKanban.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineKanban.tsx) — Lienzo visual del embudo Kanban con `SortableContext`, columnas dinámicas y controles horizontales.
- [`PipelineColumn.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineColumn.tsx) — Columna individual de etapa con métricas monetarias acumuladas, colapso visual y listado ordenado.
- [`OpportunityCard.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/OpportunityCard.tsx) — Tarjeta arrastrable de oportunidad con nombre de proyecto, empresa/contacto, monto, moneda, ejecutivo, canal de origen (`OpportunityChannelBadge`), semáforo SLA y menú contextual.
- [`Popover.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/Popover.tsx) — Popover flotante para previsualización rápida de detalles del trato.
- [`PipelineBoard.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineBoard.tsx) — Vista tabular comercial integrada sobre el componente compartido `Table` (`@tanstack/react-table` variante `cards`), ordenamiento por encabezados, acordeón responsive en móvil y paginación.
- [`OpportunityForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/OpportunityForm.tsx) — Formulario de alta/edición de acuerdos con validación Yup, selector de ejecutivos activos (preservando dueño inactivo existente vía `resolveAssigneeOption`), productos y tipos de cambio.
- [`FilesTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/FilesTab.tsx) & [`InteractionsTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/InteractionsTab.tsx) — Pestañas de archivos adjuntos y bitácora de interacciones del trato.
- [`PipelineModals.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineModals.tsx) — Gestor centralizado de modales y drawers del embudo.
- [`PipelineStagesSettings.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineStagesSettings.tsx) — Configuración de etapas comerciales, ordenación interactiva, colores, límites y tipos ganada/perdida.
- [`PipelineCustomFilterModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/components/PipelineCustomFilterModal.tsx) — Modal multi-regla para consultas avanzadas combinadas (AND / OR).
- [`schemas/pipeline.schema.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/schemas/pipeline.schema.ts) — Esquemas Yup y contratos tipados del embudo.

### 2.2 Mesa de Ayuda y Soporte (`src/features/helpdesk/`)

- [`HelpdeskKanban.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/HelpdeskKanban.tsx) — Tablero de soporte por etapas de resolución (Abierto, En Progreso, Esperando Cliente, Resuelto).
- [`HelpdeskColumn.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/HelpdeskColumn.tsx) — Columna droppable de tickets con contadores de volumen y severidad.
- [`TicketCard.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketCard.tsx) — Tarjeta de ticket con indicador de prioridad cromática, número de folio y días transcurridos.
- [`TicketDetail.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketDetail.tsx) — Panel modal de detalle integral con cambio de etapa, asignación a agentes activos (preservando agente inactivo previo) y pestañas.
- [`TicketInteractionsTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketInteractionsTab.tsx) — Feed de notas públicas e internas entre técnicos y clientes.
- [`TicketsListTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/TicketsListTable.tsx) — Vista de lista sobre `Table` (`cards`/`flat`), con ordenamiento multivariable, semáforo SLA, alerta de casos desatendidos (>24h sin agente) y paginación.
- [`HelpdeskModals.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/HelpdeskModals.tsx) & [`HelpdeskStagesSettings.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/components/HelpdeskStagesSettings.tsx) — Modales de conversión a oportunidad y configuración de etapas.

### 2.3 Agenda y Actividades (`src/features/activities/`)

- [`ActivitiesPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/ActivitiesPage.tsx) — Orquestador maestro del módulo con conmutador de vistas (Calendario vs Listado), filtro por usuarios activos (y opción `"Usuarios inactivos"` para Admin) y Socket.IO (`/activities`).
- [`ActivitiesFilters.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/components/ActivitiesFilters.tsx) — Integración de `UnifiedSearchBar` incrustada con chips interactivos (`badges`) y panel desplegable de filtros.
- [`ActivitiesTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/components/ActivitiesTable.tsx) — Vista tabular sobre `Table` (`variant="cards"`), exportaciones PDF/Excel, badges para Google/Outlook y paginación.
- [`ActivitiesNavTabs.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/components/ActivitiesNavTabs.tsx) — Conmutador visual entre "Tabla" y "Calendario".
- [`ActivityModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/components/ActivityModal.tsx) & [`ActivityForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/components/ActivityForm.tsx) — Modal y formulario reactivo con Yup (`activityValidationSchema`), recordatorios y vinculación comercial.
- [`ActivitiesTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/components/ActivitiesTab.tsx) — Subcomponente para la pestaña de Actividades dentro de oportunidades.
- [`components/calendar/`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/components/calendar/) — Submódulo de FullCalendar (`ActivitiesCalendar.tsx`, `ActivityEventCard.tsx`, `ActivityPopover.tsx`, `ActivityTypeLegend.tsx`, `calendar.css`).
- [`activities.columns.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/utils/activities.columns.tsx) & [`activities.helpers.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/utils/activities.helpers.ts) — Columnas de TanStack Table, filtrado y exportación PDF/CSV.

### 2.4 Directorio de Clientes y Cuentas B2B (`src/features/crm/`)

- [`ClientsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/ClientsPage.tsx) — Orquestador del directorio comercial con sub-pestañas ("Contactos" vs "Empresas"), filtros por ejecutivo activo e inactivos (Admin).
- [`ContactsTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/contacts/components/ContactsTable.tsx) — Vista tabular de contactos sobre `Table` (`variant="cards"`), categoría comercial, buscador y filtro de ejecutivo.
- [`CompaniesTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/companies/components/CompaniesTable.tsx) — Vista tabular de empresas B2B sobre `Table` (`variant="cards"`), filtro de ejecutivo y switch de estatus.
- [`ContactModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/contacts/components/ContactModal.tsx) & [`ContactForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/contacts/components/ContactForm.tsx) — Modal y formulario de contacto con Yup y preservación visual de ejecutivo inactivo al editar.
- [`CompanyModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/companies/components/CompanyModal.tsx) & [`CompanyForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/companies/components/CompanyForm.tsx) — Modal y formulario de empresa B2B con Yup y preservación visual de ejecutivo inactivo al editar.

### 2.5 Catálogo de Productos y Servicios (`src/features/products/`)

- [`ProductsTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/products/components/ProductsTable.tsx) — Vista tabular homologada sobre `Table` (`variant="cards"`), ordenamiento, miniatura y switch de activación.
- [`ProductForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/products/components/ProductForm.tsx) — Formulario modal para creación/edición de productos y notas para IA.
- [`ProductFiltersBar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/products/components/ProductFiltersBar.tsx) — Barra de búsqueda y filtrado de catálogo.
- [`ProductFilesTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/products/components/ProductFilesTab.tsx) — Gestión y previsualización de fichas técnicas en PDF e imágenes.

### 2.6 Control de Gastos Corporativos (`src/features/expenses/`)

- [`ExpensesTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/expenses/components/ExpensesTable.tsx) — Vista tabular sobre `Table` (`variant="cards"`), formateo monetario, responsable y comprobantes.
- [`ExpenseForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/expenses/components/ExpenseForm.tsx) — Formulario reactivo para registro y edición de gastos.
- [`ExpenseFiltersBar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/expenses/components/ExpenseFiltersBar.tsx) — Barra de filtros por usuario responsable, fecha y buscador por concepto.
- [`ReceiptUploadModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/expenses/components/ReceiptUploadModal.tsx) — Diálogo modal para carga y visualización de recibos y facturas.

### 2.7 Administración de Usuarios y RBAC (`src/features/users/`)

- [`UsersTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/users/components/UsersTable.tsx) — Vista tabular sobre `Table` (`variant="cards"`), avatar dinámico, badges de roles RBAC, switches activo/inactivo y edición.
- [`UserForm.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/users/components/UserForm.tsx) — Formulario de alta y edición de cuentas de ejecutivos y administradores.
- [`UserFiltersBar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/users/components/UserFiltersBar.tsx) — Barra de búsqueda por nombre/correo y filtrado por roles.
- [`ProfileImageUploadModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/users/components/ProfileImageUploadModal.tsx) — Diálogo para actualización de fotografía de perfil.

### 2.8 Chat Omnicanal y Mensajería Modular (`src/features/conversations/`)

- [`ConversationsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/pages/ConversationsPage.tsx) — Orquestador maestro del módulo con Socket.IO (`/conversations`) y sincronización de URL (`?id=...`).
- [`ChatListSidebar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/ChatListSidebar.tsx) — Bandeja lateral con filtros por canal, badges bot/humano y ventana de WhatsApp.
- [`ChatWindowHeader.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/ChatWindowHeader.tsx) — Cabecera de conversación activa con selector de ejecutivos activos (preservando dueño inactivo previo), ventana de 23h y toggle IA/Humano.
- [`MessageFeed.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/MessageFeed.tsx) — Feed cronológico con receipts de entrega, notas de voz y cotizaciones PDF.
- [`MessageInputBar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/MessageInputBar.tsx) — Barra de entrada con detección de ventana de 23h y hover preview de plantilla base.
- [`WhatsAppTemplateSelectorModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/WhatsAppTemplateSelectorModal.tsx) — Modal con catálogo filtrable de plantillas de Meta y parámetros dinámicos.
- [`WebChat.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/WebChat.tsx) — Widget flotante global de asistencia inteligente en lenguaje natural.

### 2.9 Centro de Configuración (`src/features/settings/`)

- [`SettingsSidebar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/SettingsSidebar.tsx) — Menú vertical de navegación del centro de configuración.
- [`MyCompanyPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/MyCompany/MyCompanyPage.tsx) & [`InteractionHistoryTable.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/MyCompany/components/InteractionHistoryTable.tsx) — Perfil organizacional, suscripción, consumo de IA e historial exportable.
- [`MyCalendarPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/MyCalendar/MyCalendarPage.tsx) — Vinculación OAuth2 con Google Calendar y Microsoft Outlook.
- [`ActivityTypesPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/ActivityTypes/ActivityTypesPage.tsx) — Catálogo de tipos de actividad con vista previa cromática.
- [`AiAgentChannelsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/AiAgentChannelsPage.tsx) — Orquestador visual de Agente IA, subagentes y canales omnicanal.
- [`AutomaticNotificationsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AutomaticNotifications/AutomaticNotificationsPage.tsx) — Configuración del cron de tickets desatendidos y semáforos vencidos.
- [`GlobalAiCredentialsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/GlobalAiCredentials/GlobalAiCredentialsPage.tsx) — Credenciales globales de LLM (SuperAdmin).
- [`TenantsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/Tenants/TenantsPage.tsx) & [`TenantAudioUsageModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/Tenants/components/TenantAudioUsageModal.tsx) — Gestión de organizaciones, planes, cola de renovación, Audio IBM STT y auditoría (SuperAdmin).
- [`SubscriptionPlansPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/SubscriptionPlans/SubscriptionPlansPage.tsx) — Planes de suscripción SaaS (SuperAdmin).
- [`OpportunityCatalogsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/OpportunityCatalogs/OpportunityCatalogsPage.tsx) & [`OpportunityLabelsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/OpportunityLabels/OpportunityLabelsPage.tsx) — Catálogos dinámicos y etiquetas de oportunidad.
- [`DashboardIndicatorsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/DashboardIndicators/DashboardIndicatorsPage.tsx) — Indicadores analíticos del dashboard.

---

## 🛠️ 3. Componentes Compartidos del Sistema (`src/shared/` & Utilerías)

| Componente / Utilidad | Propósito Técnico |
| :--- | :--- |
| **`Table`** ([`src/shared/components/Table/`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Table/)) | **Suite headless de tablas basada en `@tanstack/react-table` 8.x.** Estandarizada en todo el CRM (`RecordsTable`, `PipelineBoard`, `FilesTab`, `ProductFilesTab`, `TicketsListTable`, `ActivitiesTable`, `ContactsTable`, `CompaniesTable`, `ProductsTable`, `ExpensesTable`, `UsersTable` y `settings`). Incluye variantes `cards` y `flat`, paginación desacoplada (`TablePagination`), pie fijo (`footerRow`), `TableLoading` y `TableEmpty`. |
| [`fileAttachments.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/utils/fileAttachments.tsx) | Helper compartido (`getFileAttachmentIcon`, `formatAttachmentDate`, `buildFileAttachmentColumns`) reutilizado por `FilesTab` (Oportunidades) y `ProductFilesTab` (Productos). |
| [`Switch.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Switch.tsx) | Interruptor booleano accesible (`role="switch"`, tamaños `sm`/`md`/`lg`). |
| [`KpiCard.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/KpiCard.tsx) | Tarjeta estandarizada de métricas KPI (`variant="white"` o `"tinted"`). |
| [`Button.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Button.tsx) | Botón unificado (`primary`, `indigo`, `success`, `danger`, `secondary`, `ghost`, `ghost-danger`, `icon`, tamaños y `loading`). |
| [`Input.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Input.tsx) | Campo de entrada estándar (`size`: `'default'` / `'sm'`) con `inputPrefix`, `onClear` y errores. |
| [`TextArea.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/TextArea.tsx) | Área de texto multi-línea con `forwardRef` y mensajes de error. |
| [`Select.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Select.tsx) | Selector basado en `react-select` con variantes `default` y `sm` y `menuPortalTarget`. |
| [`CreatableSelect.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/CreatableSelect.tsx) | Selector con creación de nuevas opciones al vuelo (`react-select`). |
| [`Modal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Modal.tsx) | Ventana modal accesible con ajuste dinámico al contenido (`h-auto`, `max-h-[92vh]`) y anchos semánticos. |
| [`Drawer.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Drawer.tsx) | Panel lateral deslizable accesible con soporte `side` `'right'` / `'left'`. |
| [`ConfirmModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/ConfirmModal.tsx) | Diálogo de confirmación para acciones destructivas o cambios de estado críticos. |
| [`FormField.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/FormField.tsx) | Envoltorio para campos de formulario que delega en `<Input />` o `<TextArea />`. |
| [`SettingsContainer.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/SettingsContainer.tsx) | Contenedor unificado para módulos de configuración con encabezado, descripción y `rightAction`. |
| [`Tabs.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Tabs.tsx) | Pestañas de navegación interna estilizadas con contadores. |
| [`Dropzone.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Dropzone.tsx) | Área de arrastrar y soltar para carga de archivos adjuntos, recibos, fichas técnicas y logos. |
| [`UnifiedSearchBar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/UnifiedSearchBar.tsx) | Barra de búsqueda universal con debounce, sugerencias rápidas y chips (`badges`). |
| [`StageStepper.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/StageStepper.tsx) | Indicador visual interactivo tipo "pasos" para etapas de oportunidades o tickets. |
| [`StageVisibilitySelector.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/StageVisibilitySelector.tsx) | Selector de visibilidad de etapas en tableros Kanban. |
| [`Badge.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Badge.tsx) | Etiqueta cromática compacta (`dot` y múltiples temas). |
| [`EmptyState.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/EmptyState.tsx) | Mensaje visual estilizado para listas o búsquedas sin resultados. |
| [`Loader.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Loader.tsx) | Spinner SVG estándar (`xs` \| `sm` \| `md` \| `lg`, `inline`). |
| [`SkeletonLoader.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/SkeletonLoader.tsx) | Esqueleto de carga de baja fidelidad. |
| [`Notification.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Notification.tsx) & [`useNotification.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useNotification.ts) | Sistema unificado de feedback (`showToast` para `success`/`error`/`warning`, `<Loader size="lg" />` para `loading`, diálogo modal para `confirmation`). |
| [`PwaUpdateNotification.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/PwaUpdateNotification.tsx) | Banner flotante para actualización controlada de la PWA (`SKIP_WAITING` + reload). |
| [`ConnectionStatusBadge.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/ConnectionStatusBadge.tsx) | Indicador visual de conectividad WebSocket en vivo / reconectando. |
| [`useFormValidation.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useFormValidation.ts) | Hook de validación declarativa con esquemas Yup. |
| [`activityColors.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/utils/activityColors.ts) | Utilería `getActivityColor` para colores pastel HSL consistentes en Agenda y Tipos de Actividad. |
| [`toast.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/utils/toast.ts) | Utilería `showToast` (`@shared/utils/toast`) sobre SweetAlert2 (`z-[200]`). |
| [`yupValidation.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/utils/yupValidation.ts) | Utilería centralizada Yup (`validateWithSchema`, helpers y regex compartidos). |

---

## 🔗 Enlaces Relacionados

- [[MOC - Mapa de Contenidos Frontend]] — Índice maestro de contenidos.
- [[Matriz de Servicios y Hooks API]] — Servicios y hooks que alimentan estos componentes.
- [[CRM TIBS APP]] — Hub Principal.
