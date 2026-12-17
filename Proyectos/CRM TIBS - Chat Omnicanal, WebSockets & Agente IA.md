---
title: CRM TIBS - Chat Omnicanal, WebSockets & Agente IA
tags:
  - "#proyecto"
  - "#omnicanalidad"
  - "#websockets"
  - "#socketio"
  - "#agente-ia"
  - "#whatsapp"
  - "#plantillas-meta"
date: 2026-09-09
status: produccion
---

# 💬 CRM TIBS — Chat Omnicanal, WebSockets & Agente IA

Este documento detalla la arquitectura de comunicación en tiempo real de **CRM TIBS App**, la integración bidireccional con **Socket.IO Client** ([`socket.io-client`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/package.json)), el hook orquestador [`useConversationsSocket.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/hooks/useConversationsSocket.ts), el conmutador de control del **Agente de IA**, la política de ventana de 23 horas de WhatsApp, la **Plantilla Base (`crm_inicio_conversacion`)**, la vinculación **Meta OAuth2** y el asistente flotante [`WebChat.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/WebChat.tsx).

---

## 🏗️ Arquitectura Modular del Módulo de Conversaciones (`src/features/conversations/`)

```
src/features/conversations/
├── index.ts                              # Exportador barril principal
├── pages/
│   └── ConversationsPage.tsx             # Orquestador del módulo con Socket.IO, selección en vivo y guards
│
├── components/
│   ├── ChatListSidebar.tsx               # Barra lateral interactiva con filtros de canal, búsqueda y badges de no leídos
│   ├── ChatWindowHeader.tsx              # Cabecera con cliente, canal, Bot IA, selector de ejecutivo y ventana 23h
│   ├── MessageFeed.tsx                   # Feed cronológico de mensajes en tiempo real con receipts y notas de voz
│   ├── MessageInputBar.tsx               # Barra de texto con hover preview de plantilla WhatsApp y envío en 1 clic
│   ├── WhatsAppTemplateSelectorModal.tsx # Selector modal de plantillas oficiales de Meta
│   ├── WebChat.tsx                       # Asistente conversacional flotante CRM (texto y voz IBM STT)
│   └── WebChat.css
│
├── hooks/
│   └── useConversationsSocket.ts         # Orquestador del socket, eventos en tiempo real y sincronización REST
│
└── utils/
    ├── messageUtils.tsx                  # Formateo de fechas, ventana Meta 23h y tarjetas de cotizaciones PDF
    └── whatsappTemplateSchema.ts         # Esquemas Yup para cuerpo/cabecera/pie de plantilla WhatsApp
```

###### Principios del Módulo:
1. **Interfaz Focalizada:** Mensajería a pantalla completa con actualización reactiva al instante (`selectedConvRef.current`).
2. **Resiliencia WebSocket:** Factoría unificada `createAppSocket` con `safeDisconnect`, reconexión REST defensiva y [`ConnectionStatusBadge`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/ConnectionStatusBadge.tsx).
3. **Asignación Segura de Ejecutivos:** `useConversationsSocket` carga únicamente ejecutivos activos vía `getActiveUsers()`. En [`ChatWindowHeader.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/ChatWindowHeader.tsx), el selector solo permite reasignar a usuarios activos y utiliza [`resolveAssigneeOption`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/usersFilterHelpers.ts) para seguir mostrando el ejecutivo inactivo previamente asignado cuando corresponda.
4. **Selector de Canales Compacto (`ChatListSidebar.tsx`):** Cuadrícula de 5 columnas (`Todos`, `WhatsApp`, `Facebook Messenger`, `Instagram Direct`, `WebChat`) con badges de no leídos.

---

## ⚡ Secuencia de Mensajería en Tiempo Real y Alternancia IA / Humano

```mermaid
sequenceDiagram
    autonumber
    participant Cliente as Cliente (WhatsApp / Web)
    participant Gateway as Backend Gateway (/conversations)
    participant SocketHook as useConversationsSocket (Frontend)
    participant Feed as MessageFeed UI
    participant Agent as Agente Humano

    Cliente->>Gateway: Envía mensaje ("Hola, quiero información")
    Gateway->>Gateway: Agente IA procesa y responde automáticamente
    Gateway-->>SocketHook: Evento WebSocket 'message_received'
    SocketHook->>Feed: Añade mensaje al estado, auto-scroll y renueva ventana 23h
    
    Note over Gateway,SocketHook: El cliente solicita hablar con un humano
    Agent->>SocketHook: Clic en Toggle Bot (botActive = false)
    SocketHook->>Gateway: PATCH /api/conversations/:id/bot-status { botActive: false }
    Gateway-->>SocketHook: Evento WebSocket 'bot_status_changed'
    SocketHook->>Feed: Desactiva IA en vivo (Modo Atención Humana)
    
    Agent->>SocketHook: Escribe respuesta manual en MessageInputBar
    SocketHook->>Gateway: POST /api/conversations/:id/messages
    Gateway->>Cliente: Despacha mensaje a WhatsApp del cliente
    Gateway-->>SocketHook: Evento WebSocket 'message_status_updated' (sent -> delivered -> read)
```

---

## 🔌 1. Conexión WebSocket Resiliente y Prevención de Stale Closures

Toda la comunicación en tiempo real se centraliza en [`socketClient.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/socket/socketClient.ts) mediante `createAppSocket()`, consumida en [`useConversationsSocket.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/hooks/useConversationsSocket.ts):

```typescript
const socket = createAppSocket({
  namespace: 'conversations',
  query: { userId: currentUserId },
});
```

* **Transporte Híbrido y Reconexión Infinita:** `['websocket', 'polling']`, backoff exponencial (`1s`–`5s`) y re-fetch automático REST tras reconexiones.
* **Referencias Mutables:** `selectedConvRef`, `allUsersRef`, `loadConversationsListRef` evitan *stale closures*.
* **Aislamiento Multi-Tenant (`tenant:${schema_name}`):** Inyección de `tenantSchema` en handshake y eventos `set_tenant` / `join_tenant`.

---

## 📡 2. Catálogo de Eventos WebSocket Escuchados

| Evento Socket | Payload | Efecto en la Interfaz |
| :--- | :--- | :--- |
| **`connect`** | Vacío | Confirma conexión activa y sincroniza lista/mensajes tras microcorte. |
| **`message_received`** | `Message` | Posiciona la conversación en el índice 0, actualiza `unreadMap`, anexa el mensaje al feed y renueva `is24HourWindowActive`. |
| **`message_status_updated`** | `MessageStatusUpdatedEvent` | Actualiza `pending`, `sent`, `delivered`, `read` o `failed` en el feed y barra lateral. |
| **`bot_status_changed`** | `{ conversationId, botActive }` | Conmuta el switch de IA en [`ChatWindowHeader.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/ChatWindowHeader.tsx) y en [`ChatListSidebar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/ChatListSidebar.tsx). |
| **`conversation_assigned`** | `{ conversationId, assignedUserId }` | Actualiza avatar y nombre del ejecutivo asignado en tiempo real. |

---

## 🟢 3. Política de Ventana de 24h y Margen de 23 Horas en WhatsApp

* Meta aplica 24h desde `lastCustomerMessageAt`; el CRM aplica un corte preventivo a las **23 horas**.
* En [`MessageInputBar.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/MessageInputBar.tsx), al expirar la ventana se habilita el botón `[ ⚡ Enviar Plantilla ]` con previsualización flotante y envío en 1 clic.
* Si el backend responde HTTP 400 por ventana expirada, [`useConversationsSocket.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/hooks/useConversationsSocket.ts) abre automáticamente el selector de plantillas.

---

## ⚡ 4. Plantilla Base de WhatsApp (`crm_inicio_conversacion`)

Implementado en [`WhatsAppBaseTemplateSettings.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/components/WhatsAppBaseTemplateSettings.tsx), integrado en [`AiAgentChannelsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/AiAgentChannelsPage.tsx):

* Validaciones Yup en [`whatsappTemplateSchema.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/utils/whatsappTemplateSchema.ts) (y re-export en [`src/features/settings/AiAgentChannels/schemas/whatsappTemplate.schema.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/schemas/whatsappTemplate.schema.ts)) con [`useFormValidation.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/hooks/useFormValidation.ts).
* Estandarizado con componentes compartidos de [`src/shared/components/`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/): [`Modal`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Modal.tsx), [`Badge`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Badge.tsx), [`Button`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Button.tsx), [`EmptyState`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/EmptyState.tsx), [`Input`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Input.tsx), [`TextArea`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/TextArea.tsx), [`Loader`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Loader.tsx) y [`Notification`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/components/Notification.tsx).

---

## 📬 5. Rastreo de Estados de Entrega & Notas de Voz

* Estados `pending`, `sent`, `delivered`, `read`, `failed` en [`MessageFeed.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/MessageFeed.tsx).
* Soporte completo para mensajes `'audio'` y `'audio_unsupported'` (`MicOff` cuando IBM Audio STT está deshabilitado).

---

## 🤖 6. Asistente Virtual Flotante (`WebChat.tsx`)

Implementado en [`WebChat.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/conversations/components/WebChat.tsx) consumiendo [`webchatService.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/core/services/webchatService.ts):
* Control dinámico de audio (`GET /api/webchat/audio-status`), grabación `MediaRecorder`, transcripción IBM STT (`POST /api/webchat/transcribe`) y consultas analíticas (`POST /api/webchat/query`) con `dashboardRedirect`.

---

## 🏛️ 7. Vinculación Meta OAuth2 y Canal WebChat Externo

* Vinculación 1-clic de Facebook e Instagram desde [`AiAgentChannelsPage.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/AiAgentChannelsPage.tsx) y [`AiChannelsTab.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/components/AiChannelsTab.tsx) con popup [`OAuthCallbackPopup.tsx`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/features/settings/AiAgentChannels/components/OAuthCallbackPopup.tsx) e IPC tripartita (`BroadcastChannel`, `postMessage`, `localStorage`).
* Feedback unificado mediante [`toast.ts`](file:///c:/Users/sopor/Proyectos/CRM/crm-tibs-app/src/shared/utils/toast.ts).
* Unicidad multi-tenant 1:1 validada en backend (`meta-oauth.service.ts`, `conversations.service.ts`).

---

## 🔗 Enlaces Relacionados
* [[CRM TIBS APP]] — Hub Maestro.
* [[CRM TIBS - Multi-Tenancy, Axios & Interceptores]] — Propagación de esquema y manejo de errores 402.
* [[CRM TIBS - Cotizaciones PDF & Modulo de Productos]] — Detección de cotizaciones PDF dentro del chat.
* [[CRM TIBS - Centro de Configuracion, Tenants & Roles]] — Configuración de canales, sub-agentes y llaves Meta.
