---
title: CRM TIBS - Módulo de Clientes, Empresas & CRM
tags:
  - "#proyecto"
  - "#crm"
  - "#clientes"
  - "#empresas"
  - "#interacciones"
  - "#b2b"
  - "#arquitectura-modular"
date: 2026-09-30
status: produccion
---

# 👥 CRM TIBS — Módulo de Clientes, Empresas & CRM

Este documento detalla la gestión de cuentas corporativas (**Empresas**) y contactos individuales (**Clientes**) en el modelo de ventas B2B de **CRM TIBS App**, su **Arquitectura Modular por Capas** bajo `src/features/crm/`, el seguimiento cronológico de la bitácora de interacciones y su interconexión con el Pipeline y Helpdesk.

---

## 🏛️ Modelo Relacional de Entidades CRM

```mermaid
erDiagram
    COMPANY ||--o{ CLIENT : "emplea / agrupa"
    COMPANY ||--o{ OPPORTUNITY : "genera contratos"
    COMPANY ||--o{ TICKET : "solicita soporte"

    CLIENT ||--o{ OPPORTUNITY : "contacto principal"
    CLIENT ||--o{ INTERACTION : "participa"
    CLIENT ||--o{ ACTIVITY : "asiste a citas"
    CLIENT ||--o{ TICKET : "reporta incidencias"

    OPPORTUNITY ||--o{ INTERACTION : "registra bitácora"

    COMPANY {
        string id PK
        string nombre
        string correo
        string telefono
        string website
        string direccion
        boolean estatus
        datetime created_at
    }

    CLIENT {
        string id PK
        string companyId FK
        string nombre
        string apellido
        string correo
        string telefono
        string puesto
        string category "Contacto | Lead | Cliente"
        boolean estatus
    }

    INTERACTION {
        string id PK
        string opportunity_id FK
        string client_id FK
        string tipo "Llamada | Correo | Reunión | Nota"
        string comentarios
        datetime fecha
    }
```

---

## 🏗️ Arquitectura Modular del Directorio Comercial (`src/features/crm/`)

Siguiendo el estándar de arquitectura modular implementado en el módulo de configuraciones (`src/features/settings/`), el módulo de clientes y cuentas B2B opera bajo un directorio unificado con dos submódulos autónomos (`contacts/` y `companies/`):

```
src/features/crm/
├── ClientsPage.tsx                  # Orquestador del módulo con control de sub-pestañas, filtros por ejecutivo y guards
├── index.ts                         # Exportador barril principal
│
├── components/                      # Componentes compartidos del contenedor
│   └── ClientsNavTabs.tsx           # Conmutador visual estilizado ("Contactos" vs "Empresas") con contadores
│
├── contacts/                        # 👤 SUBMÓDULO DE CONTACTOS (Personas)
│   ├── index.ts
│   ├── components/
│   │   ├── ContactsStatsBanner.tsx  # KPIs: Total Contactos, Activos, Con Empresa, Sin Asignar
│   │   ├── ContactsTable.tsx        # Tabla TanStack Table con buscador, filtro de ejecutivo y paginación
│   │   ├── ContactModal.tsx         # Modal contenedor responsive
│   │   └── ContactForm.tsx          # Formulario reactivo con Yup, FormField, CreatableSelect y resolveAssigneeOption
│   ├── schemas/
│   │   └── contacts.schema.ts       # Esquema Yup (contactValidationSchema), ContactFormData, Filtros y KPIs
│   └── utils/
│       ├── contacts.columns.tsx     # ColumnDef<Client> con avatar, categoría cromática y acciones
│       └── contacts.helpers.ts      # validateContactForm (Yup async runner), calculateContactStats, filterContacts
│
└── companies/                       # 🏢 SUBMÓDULO DE EMPRESAS (Cuentas B2B)
    ├── index.ts
    ├── components/
    │   ├── CompaniesStatsBanner.tsx # KPIs: Total Cuentas, Activas, Con Contactos, Inactivas
    │   ├── CompaniesTable.tsx       # Tabla TanStack Table con buscador, filtro de ejecutivo, estado y acciones
    │   ├── CompanyModal.tsx         # Modal contenedor responsive
    │   └── CompanyForm.tsx          # Formulario reactivo con Yup, FormField, TextArea y resolveAssigneeOption
    ├── schemas/
    │   └── companies.schema.ts      # Esquema Yup (companyValidationSchema), CompanyFormData, Filtros y KPIs
    └── utils/
        ├── companies.columns.tsx    # ColumnDef<Company> con razón social, website clicable y acciones
        └── companies.helpers.ts     # validateCompanyForm (Yup async runner), calculateCompanyStats, filterCompanies
```

---

## 👤 1. Submódulo de Contactos (`src/features/crm/contacts/`)

El catálogo de personas individuales y tomadores de decisiones opera a través de [`clientsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/clientsService.ts):

* **Validación Declarativa con Yup (`contacts.schema.ts`):**
  - Esquema `contactValidationSchema` bajo la regla de requeridos mínimos: **únicamente `nombre` es obligatorio (*)** con validación de 2 a 60 caracteres.
  - Campos opcionales: `apellido`, `correo`, `telefono`, `puesto`, `category`, `ejecutivo_id` y `companyId`/`empresa`.
  - Runner asíncrono puro `validateContactForm` que devuelve los errores agrupados en `Record<string, string>`.
* **Sanitización de Payloads (`clientsService.ts`):**
  - `sanitizeClientPayload` en `POST /api/clients` (`createClient`) y `PATCH /api/clients/:id` (`updateClient`), convirtiendo cadenas vacías a `null`.
* **Indicadores Métricos KPI (`ContactsStatsBanner.tsx`):**
  - Total de Contactos, Contactos Activos, Vinculados a Empresa e Independientes.
* **Tabla Homologada TanStack (`ContactsTable.tsx` & `contacts.columns.tsx`):**
  - Integra el componente compartido `Table` (`src/shared/components/Table`) en variante `cards`, buscador libre, filtro de categoría, estado activo/inactivo y selector de ejecutivo (`executiveOptions`, mostrando `"Usuarios inactivos"` únicamente a administradores vía `isAssignedToInactiveUser`).
* **Asignación Segura (`ContactForm.tsx`):**
  - Recibe únicamente ejecutivos activos (`getActiveUsers()`) en las opciones del selector, y emplea [`resolveAssigneeOption`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/usersFilterHelpers.ts) para mostrar en el valor inicial al ejecutivo inactivo originalmente guardado al editar un contacto existente.

---

## 🏢 2. Submódulo de Cuentas B2B / Empresas (`src/features/crm/companies/`)

El catálogo de organizaciones corporativas opera a través de [`companiesService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/companiesService.ts):

* **Validación Declarativa con Yup (`companies.schema.ts`):**
  - **Únicamente `nombre` (razón social / nombre comercial) es obligatorio (*)** entre 2 y 120 caracteres; campos opcionales (`correo`, `telefono`, `website`, `direccion`, `ejecutivo_id`).
* **Sanitización de Payloads (`companiesService.ts`):**
  - `sanitizeCompanyPayload` en `POST /api/companies` y `PATCH /api/companies/:id`.
* **Tabla Homologada TanStack (`CompaniesTable.tsx` & `companies.columns.tsx`):**
  - Integra el componente compartido `Table` (`src/shared/components/Table`) en variante `cards`, contador de contactos asociados, enlace externo oficial, selector de ejecutivo (`executiveOptions` con soporte `"Usuarios inactivos"` para Admin) y conmutador de estado con [`ConfirmModal.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/ConfirmModal.tsx).
* **Asignación Segura (`CompanyForm.tsx`):**
  - Selector con ejecutivos activos y preservación visual de propietario inactivo existente mediante `resolveAssigneeOption`.

---

## ⚡ 3. Orquestador y Ciclo de Vida (`ClientsPage.tsx`)

* **Guards de Red (`useRef`):** Emplea `isFetchingRef` para prevenir peticiones simultáneas en React 19 StrictMode.
* **Sincronización de URL:** Detecta y actualiza el query param `?tab=contacts` o `?tab=companies`.
* **Rutas Canónicas:** [`ClientsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/crm/ClientsPage.tsx) atiende directamente `/clients` y `/companies` (`defaultTab="companies"`) en [`App.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/App.tsx).

---

## 📝 4. Bitácora de Interacciones (`InteractionsTab.tsx`)

A través de [`interactionsService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/interactionsService.ts), los ejecutivos registran llamadas, correos, reuniones y notas privadas vinculadas al cliente y oportunidad.

---

## 🔗 Enlaces Relacionados
* [[CRM TIBS APP]] — Hub Maestro.
* [[CRM TIBS - Tablero Kanban & Pipeline Comercial]] — Oportunidades vinculadas a clientes.
* [[CRM TIBS - Mesa de Ayuda, Tickets & Helpdesk]] — Tickets de soporte asociados a empresas.
* [[CRM TIBS - Centro de Configuracion, Tenants & Roles]] — Arquitectura modular de referencia.
