---
title: CRM TIBS - Centro de Configuración, Tenants & Roles
tags:
  - "#proyecto"
  - "#configuracion"
  - "#tenants"
  - "#roles"
  - "#rbac"
  - "#planes-saas"
  - "#consumo-ia"
  - "#analitica-ia"
  - "#my-company"
  - "#activity-types"
date: 2026-09-28
status: produccion
---

# ⚙️ Billy Sales & Services — Centro de Configuración, Tenants & Roles

Este documento describe la arquitectura del panel de administración central ([`SettingsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/SettingsPage.tsx)), la gestión de inquilinos (**Tenants**) y planes de suscripción SaaS, **Mi Empresa & Consumo de IA** ([`MyCompanyPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/MyCompany/MyCompanyPage.tsx)), **Mi Calendario** ([`MyCalendarPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/MyCalendar/MyCalendarPage.tsx)), **Tipos de Actividad** ([`ActivityTypesPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/ActivityTypes/ActivityTypesPage.tsx)), canales e IA ([`AiAgentChannelsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/AiAgentChannelsPage.tsx)) y gobernanza RBAC.

---

## 🏛️ Jerarquía de Ajustes y Ámbitos de Seguridad (RBAC)

```mermaid
graph TD
    subgraph AmbitoSuperAdmin ["👑 Ámbito SuperAdmin (Plataforma Global)"]
        Tenants["🏢 Gestión de Tenants (`TenantsPage`)<br/>- Aprovisionamiento de Esquemas PostgreSQL<br/>- Planes (Inmediato vs Próximo Período)<br/>- Colas de Renovación Proyectadas<br/>- Consumo de Tokens y sobregiro (allow_extra)"]
        Plans["💳 Catálogo de Planes SaaS (`SubscriptionPlansPage`)<br/>- TanStack Table, Yup y FormField"]
        AICreds["🔑 Credenciales Globales IA (`GlobalAiCredentialsPage`)<br/>- TanStack Table, Yup y toggle seguro de llaves"]
        GlobalAudit["📊 Auditoría Global de Cortesías (`CourtesyOveragesModal`)"]
    end

    subgraph AmbitoAdmin ["🏢 Ámbito Admin de Tenant (Organización)"]
        Company["🏷️ Mi Empresa & Consumo de IA (`src/features/settings/MyCompany/`)<br/>- Perfil Corporativo, Suscripción, Tokens y Auditoría"]
        ActivityTypes["📋 Tipos de Actividad (`src/features/settings/ActivityTypes/`)<br/>- TanStack Table, Yup y preview cromático"]
        Users["👥 Gestión de Usuarios (`src/features/users/pages/UsersPage.tsx`)<br/>- Alta de Ejecutivos, Roles, Estatus y Avatares"]
        Catalogs["📑 Catálogos Dinámicos (`OpportunityCatalogsPage`)"]
        CronSLA["⏰ Notificaciones Automáticas & Cron (`AutomaticNotificationsPage`)"]
        BotConfig["🤖 Canales y Agente IA (`src/features/settings/AiAgentChannels/`)<br/>- Lienzo visual, tabla TanStack, Meta OAuth2 y Sub-Agentes"]
    end

    subgraph AmbitoPersonal ["👤 Ámbito Ejecutivo / Usuario"]
        MyCal["📅 Mi Calendario (`src/features/settings/MyCalendar/`)<br/>- OAuth2 con Google y Outlook"]
    end

    AmbitoSuperAdmin --> AmbitoAdmin
    AmbitoAdmin --> AmbitoPersonal

    classDef sa fill:#854d0e,stroke:#eab308,color:#fff;
    classDef adm fill:#1e40af,stroke:#60a5fa,color:#fff;
    classDef usr fill:#0f766e,stroke:#2dd4bf,color:#fff;

    class Tenants,Plans,AICreds,GlobalAudit sa;
    class Company,Users,Catalogs,CronSLA,BotConfig,ActivityTypes adm;
    class MyCal usr;
```

---

## 🏢 1. Arquitectura Modular de "Mi Empresa" (`src/features/settings/MyCompany/`)

```
src/features/settings/
├── SettingsPage.tsx               # Orquestador del centro de ajustes con barra lateral y guard RBAC
└── MyCompany/                     # Módulo desacoplado de Mi Empresa
    ├── MyCompanyPage.tsx
    ├── index.ts
    ├── components/
    │   ├── CompanyProfileCard.tsx
    │   ├── PlanSubscriptionOverview.tsx
    │   ├── BillingCycleSelector.tsx
    │   ├── ChannelsConsumptionGrid.tsx
    │   ├── TopConsumersGrid.tsx
    │   ├── DailyTimelineChart.tsx
    │   ├── InteractionHistoryTable.tsx
    │   └── CourtesyOveragesModal.tsx
    ├── schemas/
    │   └── myCompany.schema.ts
    └── utils/
        ├── myCompany.helpers.tsx
        ├── interactionHistory.columns.tsx
        ├── courtesyReport.columns.tsx
        ├── exportHistory.utils.ts
        └── exportCourtesy.utils.ts
```

* Sub-pestañas integradas (Perfil, Plan & Suscripción, Canales, Top Usuarios/Clientes, Tendencia & Historial), guards de estado en vuelo (`useRef`), desacoplamiento `useCallback` y exportación institucional Excel/PDF.

---

## 📅 2. Arquitectura Modular de "Mi Calendario" (`src/features/settings/MyCalendar/`)

```
src/features/settings/MyCalendar/
├── MyCalendarPage.tsx
├── index.ts
├── components/ (CalendarSyncStatusBanner.tsx, CalendarProvidersGrid.tsx, CalendarProviderCard.tsx)
├── schemas/myCalendar.schema.ts
└── utils/myCalendar.helpers.tsx
```

* Único módulo accesible para usuarios con rol `executive`; Google Calendar y Microsoft Outlook OAuth2 con exclusividad de proveedor activo.

---

## 📋 3. Arquitectura Modular de "Tipos de Actividad" (`src/features/settings/ActivityTypes/`)

```
src/features/settings/ActivityTypes/
├── ActivityTypesPage.tsx
├── index.ts
├── components/ (ActivityTypesStatsBanner.tsx, ActivityTypesTable.tsx, ActivityTypeModal.tsx, ActivityTypeForm.tsx)
├── schemas/activityTypes.schema.ts
└── utils/ (activityTypes.columns.tsx, activityTypes.helpers.ts)
```

* Tabla sobre [`Table`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Table/), validación `activityTypeValidationSchema` y sincronización cromática mediante `getActivityColor` ([`src/shared/utils/activityColors.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/utils/activityColors.ts)).

---

## 🏷️ 4. Arquitectura Modular de "Etiquetas de Oportunidad" (`src/features/settings/OpportunityLabels/`)

```
src/features/settings/OpportunityLabels/
├── OpportunityLabelsPage.tsx
├── index.ts
├── components/ (OpportunityLabelsStepper.tsx, OpportunityFieldsSelector.tsx, OpportunityLabelEditForm.tsx, OpportunityFormMockup.tsx)
├── schemas/opportunityLabels.schema.ts
└── utils/opportunityLabels.helpers.ts
```

---

## 📑 5. Arquitectura Modular de "Valores de Catálogos" (`src/features/settings/OpportunityCatalogs/`)

```
src/features/settings/OpportunityCatalogs/
├── OpportunityCatalogsPage.tsx
├── index.ts
├── components/ (CatalogSubTabsNav.tsx, OpportunityCatalogsStatsBanner.tsx, OpportunityCatalogsTable.tsx, CatalogOptionModal.tsx, CatalogOptionForm.tsx, RelatedOpportunitiesModal.tsx)
├── schemas/opportunityCatalogs.schema.ts
└── utils/ (opportunityCatalogs.columns.tsx, opportunityCatalogs.helpers.ts)
```

* Emplea `Table<OpportunityCatalogOption>` (`src/shared/components/Table`).

---

## ⏰ 6. Arquitectura Modular de "Notificaciones Automáticas" (`src/features/settings/AutomaticNotifications/`)

```
src/features/settings/AutomaticNotifications/
├── AutomaticNotificationsPage.tsx
├── index.ts
├── components/ (CronModeSelector.tsx, CronModeInputs.tsx, CronPreviewBanner.tsx, CronFeedbackAlert.tsx)
├── schemas/automaticNotifications.schema.ts
└── utils/automaticNotifications.helpers.ts
```

---

## 📊 7. Arquitectura Modular de "Indicadores de Dashboard" (`src/features/settings/DashboardIndicators/`)

```
src/features/settings/DashboardIndicators/
├── DashboardIndicatorsPage.tsx
├── index.ts
├── components/ (DashboardIndicatorsStatsBanner.tsx, DashboardIndicatorsTable.tsx, DashboardIndicatorModal.tsx, DashboardIndicatorForm.tsx, DashboardChartStagesConfig.tsx)
├── schemas/dashboardIndicators.schema.ts
└── utils/ (dashboardIndicators.columns.tsx, dashboardIndicators.helpers.ts)
```

* Emplea `Table<DashboardIndicator>` (`src/shared/components/Table`).

---

## 🤖 8. Arquitectura Modular de "Agente IA & Canales" (`src/features/settings/AiAgentChannels/`)

```
src/features/settings/AiAgentChannels/
├── AiAgentChannelsPage.tsx
├── index.ts
├── components/ (AiAgentStatsBanner.tsx, AiAgentTabsNav.tsx, AiGeneralTab.tsx, AiOrchestratorCanvas.tsx, AiSubAgentsTable.tsx, AiChannelsTab.tsx, AiRouterModal.tsx, AiSubAgentModal.tsx, AiWhatsAppChannelModal.tsx, OAuthCallbackPopup.tsx, WhatsAppBaseTemplateSettings.tsx)
├── schemas/ (aiAgent.schema.ts, index.ts, whatsappTemplate.schema.ts)
└── utils/ (aiAgent.helpers.ts, subAgents.columns.tsx)
```

* En [`AiGeneralTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/components/AiGeneralTab.tsx), el selector de usuario por defecto (`defaultUserId`) solo muestra usuarios activos y preserva visualmente un usuario inactivo previamente guardado mediante `resolveAssigneeOption`.
* En [`SettingsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/SettingsPage.tsx), el renderizado de pestañas administrativas (`ai-agent-settings`, etc.) queda bloqueado también en `renderContent()` para usuarios no administradores antes del efecto de redirección, evitando llamadas `GET /users` no autorizadas.

---

## 🏢 9. Arquitectura Modular de "Gestión de Organizaciones" (`src/features/settings/Tenants/`)

```
src/features/settings/Tenants/
├── TenantsPage.tsx
├── index.ts
├── components/ (TenantsStatsBanner.tsx, TenantsTable.tsx, TenantProvisionModal.tsx, TenantManageModal.tsx, TenantGeneralTab.tsx, TenantPlanTab.tsx, TenantRenewalQueueTab.tsx, TenantAudioUsageModal.tsx)
├── schemas/tenants.schema.ts
└── utils/ (tenants.columns.tsx, tenants.helpers.ts)
```

* Emplea `Table<TenantPlanInfo>` (`src/shared/components/Table`), colas de renovación y control exclusivo `SuperAdmin` de Audio IBM Speech-to-Text (`ibm_audio_enabled`).

---

## 💳 10. Arquitectura Modular de "Planes de Suscripción" (`src/features/settings/SubscriptionPlans/`)

```
src/features/settings/SubscriptionPlans/
├── SubscriptionPlansPage.tsx
├── index.ts
├── components/ (SubscriptionPlansStatsBanner.tsx, SubscriptionPlansTable.tsx, SubscriptionPlanModal.tsx, SubscriptionPlanForm.tsx)
├── schemas/subscriptionPlans.schema.ts
└── utils/ (subscriptionPlans.columns.tsx, subscriptionPlans.helpers.ts)
```

* Emplea `Table<Plan>` (`src/shared/components/Table`).

---

## 🔑 11. Arquitectura Modular de "Credenciales & LLM Global" (`src/features/settings/GlobalAiCredentials/`)

```
src/features/settings/GlobalAiCredentials/
├── GlobalAiCredentialsPage.tsx
├── index.ts
├── components/ (GlobalAiStatsBanner.tsx, GlobalAiParametersCard.tsx, GlobalAiCredentialsTable.tsx, GlobalAiCredentialModal.tsx, GlobalAiCredentialForm.tsx)
├── schemas/globalAiCredentials.schema.ts
└── utils/ (globalAiCredentials.columns.tsx, globalAiCredentials.helpers.ts)
```

* Emplea `Table<LlmProviderItem>` (`src/shared/components/Table`).

---

## 👥 12. Administración de Usuarios & RBAC (`src/features/users/`)

```
src/features/users/
├── index.ts
├── pages/UsersPage.tsx
├── hooks/useUsers.ts
├── schemas/users.schema.ts
└── components/ (UsersTable.tsx, UserForm.tsx, UserFiltersBar.tsx, ProfileImageUploadModal.tsx)
```

* Vista protegida reservada para `Admin` / `SuperAdmin` (`adminOnly={true}` en `App.tsx`, respaldado por `ensureAdminOrSuperAdmin` en `GET /api/users`).
* Tabla homologada sobre `Table` (`src/shared/components/Table`), badges RBAC ([`Badge.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Badge.tsx)), conmutador de estado activo/inactivo (invalida cachés locales y sesión JWT en backend) y confirmación con [`ConfirmModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/ConfirmModal.tsx).

---

## 🔗 Enlaces Relacionados
* [[CRM TIBS APP]] — Hub Maestro.
* [[CRM TIBS - Calendario FullCalendar & Actividades]] — Sincronización y uso operativo de tipos de actividad en agenda.
* [[CRM TIBS - Multi-Tenancy, Axios & Interceptores]] — Inyección del esquema tenant en peticiones.
* [[CRM TIBS - Autenticacion, JWT & Protected Routes]] — Seguridad basada en roles.
* [[CRM TIBS - Chat Omnicanal, WebSockets & Agente IA]] — Configuración de bots y sub-agentes.
