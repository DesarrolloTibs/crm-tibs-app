---
title: Matriz de Servicios y Hooks API Frontend
tags:
  - "#indices-ai"
  - "#api"
  - "#servicios"
  - "#hooks"
  - "#axios"
date: 2026-09-08
status: produccion
---

# ⚡ Matriz de Servicios y Hooks API Frontend

Este documento detalla la capa de comunicación HTTP y reactiva de **CRM TIBS App**, integrando los **23 servicios HTTP centralizados** (y su helper de filtrado/asignación `usersFilterHelpers.ts`) en `src/core/services/`, los custom hooks modulares (`src/features/*/hooks/` y `src/shared/hooks/`) y su correspondencia con los endpoints REST y WebSockets del backend NestJS.

---

## 📡 1. Matriz de Servicios HTTP (`src/core/services/`)

Toda solicitud se despacha a través de [`axiosInstance`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/axios/axiosInstance.ts), inyectando el token JWT y el encabezado `x-tenant-schema`.

| Servicio | Métodos Principales | Endpoint Base / Rutas | Modelo / DTO Retornado |
| :--- | :--- | :--- | :--- |
| [`activitiesService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/activitiesService.ts) | `getActivities`, `createActivity`, `updateActivity`, `deleteActivity`, `getActivityTypes` | `GET/POST/PUT/DELETE /api/activities`, `/api/activities/types` | `Activity[]`, `TypeActivity[]` |
| [`authService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/authService.ts) | `login`, `refreshToken`, `forgotPassword`, `resetPassword` | `POST /api/auth/login`, `/refresh`, `/forgot-password`, `/reset-password` | `User` (guarda token en `localStorage`) |
| [`calendarIntegrationsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/calendarIntegrationsService.ts) | `getCalendarIntegrationStatus`, `getCalendarAuthUrl`, `disconnectCalendar` | `GET/DELETE /api/calendar-integrations/*` | `CalendarIntegrationStatus` |
| [`clientsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/clientsService.ts) | `getClients`, `getClientById`, `createClient`, `updateClient`, `deleteClient`, `getActiveClients`, `updateClientStatus` | `GET/POST/PUT/DELETE/PATCH /api/clients/*` | `Client[]`, `Client` |
| [`companiesService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/companiesService.ts) | `getCompanies`, `getCompanyById`, `createCompany`, `updateCompany`, `deleteCompany`, `getActiveCompanies`, `updateCompanyStatus` | `GET/POST/PUT/DELETE/PATCH /api/companies/*` | `Company[]`, `Company` |
| [`conversationsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/conversationsService.ts) | `getConversations`, `getConversationMessages`, `sendMessage`, `toggleBotStatus`, `assignConversation`, `simulateIncomingMessage`, `getAiAgentConfig`, `saveAiAgentConfig`, `getChannelConfigs`, `saveChannelConfig`, `getSubAgents`, `getFacebookAuthUrl`, `connectWhatsAppEmbedded` | `GET/POST/PATCH/DELETE /api/conversations/*`, `GET /api/conversations/oauth/facebook/auth-url`, `POST /api/conversations/oauth/whatsapp/embedded-callback` | `any[]`, `Conversation`, `Message`, `{ authUrl: string }`, `ChannelConfig` |
| [`expensesService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/expensesService.ts) | `getExpenses`, `getExpenseById`, `createExpense`, `updateExpense`, `deleteExpense`, `uploadReceipt`, `downloadReceipt`, `deleteReceipt` | `GET/POST/PUT/DELETE /api/expenses/*` | `Expense[]`, `Expense` |
| [`helpdeskCronService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/helpdeskCronService.ts) | `getHelpdeskCronConfig`, `saveHelpdeskCronConfig` | `GET/POST /api/helpdesks/cron-config` | `HelpdeskCronConfig` |
| [`interactionsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/interactionsService.ts) | `getInteractionsByOpportunity`, `createInteraction`, `deleteInteraction` | `GET/POST/DELETE /api/interactions/*` | `Interaction[]`, `Interaction` |
| [`notificationsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/notificationsService.ts) | `getMyNotifications`, `markNotificationAsRead`, `markAllNotificationsAsRead` | `GET/PATCH /api/notifications/*` | `NotificationItem[]` |
| [`opportunitiesService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/opportunitiesService.ts) | `getOpportunities`, `getOpportunity`, `createOpportunity`, `updateOpportunity`, `deleteOpportunity`, `archiveOpportunity`, `uploadOpportunityFile`, `downloadOpportunityFile`, `deleteOpportunityFile` | `GET/POST/PUT/DELETE/PATCH /api/opportunities/*` | `Opportunity[]`, `Opportunity` |
| [`opportunityCatalogsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/opportunityCatalogsService.ts) | `getCatalogOptions`, `getActiveCatalogOptions`, `createCatalogOption`, `updateCatalogOption`, `deleteCatalogOption` | `GET/POST/PUT/DELETE /api/business-lines`, `/api/delivery-types`, `/api/licensings` | `OpportunityCatalogOption[]` |
| [`opportunityLabelsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/opportunityLabelsService.ts) | `getOpportunityLabels`, `updateOpportunityLabel` | `GET/PUT /api/opportunity-labels/*` | `OpportunityLabel[]` |
| [`pipelinesService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/pipelinesService.ts) | `getMainPipeline`, `getActiveStages`, `updateMainPipeline`, `getPipelines` | `GET/PUT /api/pipelines/*` | `Pipeline`, `Stage[]` |
| [`plansService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/plansService.ts) | `getPlans`, `getPlanById`, `createPlan`, `updatePlan`, `deletePlan` | `GET/POST/PUT/DELETE /api/plans/*` | `Plan[]`, `Plan` |
| [`productsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/productsService.ts) | `getProducts`, `getProduct`, `createProduct`, `updateProduct`, `deleteProduct`, `updateProductStatus`, `uploadProductFile`, `deleteProductFile` | `GET/POST/PUT/DELETE/PATCH /api/products/*` | `Product[]`, `Product` |
| [`remindersService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/remindersService.ts) | `getRemindersByActivity`, `createReminder`, `updateReminder`, `deleteReminder` | `GET/POST/PATCH/DELETE /api/reminders/*`, `/api/reminders/activity/:activityId` | `Reminder \| null`, `Reminder` |
| [`reportsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/reportsService.ts) | `getDashboardData`, `clearDashboardCache`, `getIndicators`, `createIndicator`, `updateIndicator`, `deleteIndicator` | `GET/POST/PUT/DELETE /api/reports/*` | `DashboardData`, `DashboardIndicator[]` |
| [`tenantsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/tenantsService.ts) | `getTenants`, `getTenantById`, `getMyTenantInfo`, `getTenantConsumption`, `getTenantRenewalQueue`, `updateTenantPlan`, `enqueueTenantRenewal`, `updateQueueItem`, `removeQueueItem`, `clearRenewalQueue`, `updateAllowExtra`, `updateTenantIbmAudio`, `getAudioUsageReport`, `updateTenant`, `deleteTenant` | `GET/POST/PUT/PATCH/DELETE /api/tenants/*`, `PUT /api/tenants/:id/ibm-audio`, `GET /api/tenants/audio-usage`, `GET /api/tenants/:id/audio-usage` | `TenantPlanInfo[]`, `MyTenantInfo`, `TenantConsumptionData`, `RenewalQueueResponse`, `AudioUsageReportResponse` |
| [`ticketInteractionsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/ticketInteractionsService.ts) | `getTicketInteractions`, `createTicketInteraction`, `deleteTicketInteraction` | `GET/POST/DELETE /api/ticket-interactions/*` | `TicketInteraction[]` |
| [`ticketsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/ticketsService.ts) | `getMainHelpdesk`, `updateMainHelpdesk`, `getActiveTicketStages`, `getTickets`, `getTicket`, `createTicket`, `updateTicket`, `deleteTicket`, `archiveTicket` | `GET/POST/PUT/DELETE/PATCH /api/tickets/*`, `/api/helpdesks/*` | `Helpdesk`, `TicketStage[]`, `Ticket[]` |
| [`usersService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/usersService.ts) & [`usersFilterHelpers.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/usersFilterHelpers.ts) | `getUsers` (Admin), `getActiveUsers` (caché 3s por esquema y epoch), `clearUsersCache`, `getUserById`, `createUser`, `updateUser`, `deleteUser`, `updateUserStatus`, `uploadProfileImage`, `isAssignedToInactiveUser`, `resolveAssigneeOption` | `GET/POST/PUT/DELETE/PATCH /api/users/*`, `GET /api/users/active` | `User[]`, `User`, `AssigneeSelectOption \| null` |
| [`webchatService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/webchatService.ts) | `getWebChatAudioStatus`, `queryWebChat`, `transcribeWebChatAudio` | `GET /api/webchat/audio-status`, `POST /api/webchat/query`, `POST /api/webchat/transcribe` | `WebChatAudioStatus`, `WebChatResponse` (`answer`, `data`, `dashboardRedirect`), `WebChatTranscribeResponse` (`text`, `transcript`, `durationSeconds`) |

---

## 🎣 2. Catálogo de Custom Hooks (`src/features/*/hooks/` & `src/shared/hooks/`)

| Hook | Archivo | Responsabilidad y Flujo Reactivo | Servicios Consumidos |
| :--- | :--- | :--- | :--- |
| `usePipeline` | [`usePipeline.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/pipeline/hooks/usePipeline.ts) | Orquesta el tablero Drag & Drop (`@dnd-kit`), etapas plegadas (`foldedStageIds`), totales, filtros de texto/contacto/ejecutivo (con opción `"Usuarios inactivos"` solo Admin), confeti al ganar tratos y exportación a PDF/CSV. | `opportunitiesService`, `pipelinesService`, `opportunityCatalogsService`, `usersService` |
| `useConversationsSocket` | [`useConversationsSocket.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/hooks/useConversationsSocket.ts) | Mantiene el ciclo de vida del WebSocket (`/conversations`), feed de mensajes activos, scroll automático, toggle del bot de IA y reasignación exclusiva a ejecutivos activos (`getActiveUsers`). | `conversationsService`, `usersService` |
| *(Orquestador Actividades)* | [`ActivitiesPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/activities/ActivitiesPage.tsx) | Orquesta directamente la agenda FullCalendar, tabla, filtros por usuario activo/inactivos (Admin), WebSocket (`/activities`) y exportación PDF/CSV (reemplazó al obsoleto `useActivities.ts`). | `activitiesService`, `usersService` |
| `useHelpdesk` | [`useHelpdesk.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/helpdesk/hooks/useHelpdesk.ts) | Controla el flujo Kanban de soporte técnico con `@dnd-kit`, prioridades cromáticas, antigüedad en etapa, conversión a oportunidad comercial y modales de ticket. | `ticketsService`, `opportunitiesService`, `pipelinesService` |
| `useDashboard` | [`useDashboard.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/dashboard/hooks/useDashboard.ts) | Procesa la agregación de métricas de ventas y soporte, filtrado por fechas/moneda/ejecutivo (`getActiveUsers` + `"Usuarios inactivos"` para Admin), tipos de gráficos y resumen PDF. | `reportsService`, `usersService` |
| `useAuth` | [`useAuth.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/auth/hooks/useAuth.ts) | Decodifica el token JWT (`jwtDecode`), expone estados de autenticación, booleanos de rol (`isAdmin`, `isSuperAdmin`, `isEjecutivo`), silent refresh y logout. | `localStorage`, `authService` |
| `useAuthForms` | [`useAuthForms.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/auth/hooks/useAuthForms.ts) | Maneja validaciones y estados de formularios para login, recuperación de contraseña y cambio de clave con esquemas Yup. | `authService` |
| *(Orquestador CRM)* | [`ClientsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/ClientsPage.tsx) | Orquesta directamente Contactos y Empresas B2B con carga inicial paralela, filtros por ejecutivo activo / inactivos (Admin) y modales CRUD. | `clientsService`, `companiesService`, `usersService` |
| `useExpenses` | [`useExpenses.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/expenses/hooks/useExpenses.ts) | Controla gastos corporativos, totales, filtro por usuario activo / inactivos (Admin) y comprobantes. | `expensesService`, `usersService` |
| `useProducts` | [`useProducts.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/products/hooks/useProducts.ts) | Administra el catálogo de productos y servicios ofertados, estado de habilitación y anexos técnicos. | `productsService` |
| `useUsers` | [`useUsers.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/users/hooks/useUsers.ts) | Facilita la administración de usuarios del sistema (solo Admin), asignación de roles, activación/desactivación y avatar de perfil. | `usersService` |
| `useNotifications` | [`useNotifications.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useNotifications.ts) | Consulta y actualiza notificaciones de usuario en tiempo real vía Socket.IO (`/notifications`) en la barra de navegación. | `notificationsService` |
| `useNotification` | [`useNotification.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useNotification.ts) | Hook transversal para estado de notificaciones de carga, éxito, error y confirmación en módulos. | `showToast` |
| `useDebounce` | [`useDebounce.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useDebounce.ts) | Retrasa valores de entrada (búsqueda en filtros de Productos, Gastos y Usuarios). | — |
| `useKanbanScroll` | [`useKanbanScroll.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useKanbanScroll.ts) | Navegación horizontal con botones flotantes en tableros Kanban (Pipeline y Helpdesk). | — |
| `useFormValidation` | [`useFormValidation.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useFormValidation.ts) | Gestión de errores y validación declarativa con esquemas Yup en formularios. | — |

---

## 🔗 Enlaces Relacionados
* [[MOC - Mapa de Contenidos Frontend]] — Índice maestro de notas.
* [[CRM TIBS - Multi-Tenancy, Axios & Interceptores]] — Explicación a fondo del cliente HTTP y cabeceras.
* [[Catalogo de Componentes y Vistas]] — Vistas que consumen estos hooks y servicios.
* [[Guia de Contexto para Agentes de IA (MCP Retrieval)]] — Protocolo de consulta para agentes inteligentes.
