# Documentation: Split Window Architecture

## _Symmetric Peer-to-Peer Orchestration_

## 1. Executive Summary

The Split Window Architecture establishes a **fully symmetric, decoupled relationship** between the Takeoff and Drawing tabs instances of the HCUI application. By making the `TakeoffOrchestrator` library available in both tabs, the system eliminates the traditional "Master-Slave" or "Proxy" dependency.

Both tabs are structurally identical peers. Whichever tab initiates a takeoff process dynamically becomes the **Broadcaster**, while the other becomes the **Consumer**.

## 2. Architecture Flow Diagram

```text
====================================================================================================================================================================================
                                                             🚀 INDEPENDENT TAKEOFF FLOW & CROSS-TAB BROADCASTS 🚀
====================================================================================================================================================================================

+-----------------------------------------------------------------------------------+          +-----------------------------------------------------------------------------------+
| 🏗️ TAB A (Takeoff Tab)                                                            |          | 📐 TAB B (Drawing Tab)                                                              |
|                                                                                   |          |                                                                                   |
|                         [ Starts Takeoff Process ]                                |          |                         [ Starts Takeoff Process ]                                |
|                                     |                                             |          |                                     |                                             |
|                                     v                                             |          |                                     v                                             |
|                         +-----------------------+                                 |          |                         +-----------------------+                                 |
|                         | 🧠 TakeoffOrchestrator|                                 |          |                         | 🧠 TakeoffOrchestrator|                                 |
|                         |    (Data Access Lib)  |                                 |          |                         |    (Data Access Lib)  |                                 |
|                         +-----------+-----------+                                 |          |                         +-----------+-----------+                                 |
|                                     |                                             |          |                                     |                                             |
|                                     v                                             |          |                                     v                                             |
|                         +-----------+-----------+                                 |          |                         +-----------+-----------+                                 |
|                         | 📻 Broadcast-Split-   |                                 |          |                         | 📻 Broadcast-Split-   |                                 |
|                         |    Window-Takeoff     |                                 |          |                         |    Window-Drawing     |                                 |
|                         |    Effects            |                                 |          |                         |    Effects            |                                 |
|                         +-----------+-----------+                                 |          |                         +-----------+-----------+                                 |
|                                     |                                             |          |                                     |                                             |
+-------------------------------------|---------------------------------------------+          +-------------------------------------|---------------------------------------------+
                                      |                                                                                              |
                                      |                                     ✉️ 3 MESSAGE TYPES ✉️                                   |
                           Broadcast  |                                         ⏳ InProgress                             Broadcast  |
                                      |                                         ✅ Success                                           |
                                      |                                         ❌ Failed                                            |
                                      |                                                                                              |
                                      |                                 CONSUMES 📥                                                  |
                                      +--------------------------------------------------------------------------------------------> |
                                                                                                                                     |
                                                                            CONSUMES 📥                                              |
                                      | <--------------------------------------------------------------------------------------------+
                                      |                                                                                              |
+-------------------------------------|---------------------------------------------+          +-------------------------------------|---------------------------------------------+
|                                     v                                             |          |                                     v                                             |
|                         +-----------+-----------+                                 |          |                         +-----------+-----------+                                 |
|                         | 📊 Split-Window-      |                                 |          |                         | 📊 Split-Window-      |                                 |
|                         |    Takeoff Reducer    |                                 |          |                         |    Drawing Reducer    |                                 |
|                         +---+---------------+---+                                 |          |                         +---+---------------+---+                                 |
|                             |               |                                     |          |                             |               |                                     |
|                             v               v                                     |          |                             v               v                                     |
|               +-------------+-------+   +---+-------------------+                 |          |               +-------------+-------+   +---+-------------------+                 |
|               | 🖥️ Split-Window-    |   | 📥 Consume-Split-     |                 |          |               | 🖥️ Split-Window-    |   | 📥 Consume-Split-     |                 |
|               |    Takeoff Component|   |    Window-Takeoff     |                 |          |               |    Drawing Component|   |    Window-Drawing     |                 |
|               |                     |   |    Effects            |                 |          |               |                     |   |    Effects            |                 |
|               +---------------------+   +-----------------------+                 |          |               +---------------------+   +-----------------------+                 |
|                                                                                   |          |                                                                                   |
+-----------------------------------------------------------------------------------+          +-----------------------------------------------------------------------------------+
```

## 3. Operational Logic & Signaling

The communication layer is lightweight and purely signal-based. The Broadcaster does **not** trigger execution in the other tab; it simply reports its local lifecycle to keep the application synchronized and the user informed.

### The Signaling Flow

1.  **Process Start ⏳:** The Initiating tab starts its local `TakeoffOrchestrator` and broadcasts an `InProgress` message.
2.  **UI Blocking (Interlock) 🔒:** The Receiving tab’s Reducer catches this message, immediately triggers a **Full-UI Spinner** (not in all cases, for ScaleChange we don't trigger a spinner) and sync the necessary state. This prevents the user from performing any other action or starting a conflicting process in the secondary tab while the logic is executing elsewhere.
3.  **Terminal Status ✅/❌:** Upon local completion, the Broadcaster sends a `Success` or `Failed` message.
4.  **Unlock & Sync 🔄:** The Receiving tab’s Reducer clears the busy state and removes the spinner.
    - **On Success:** It triggers the **Consume Effects** to perform lightweight data synchronization (e.g., refreshing a grid) without ever re-running the heavy Orchestrator logic.
    - **On Failed:** It stops the spinner and updates the state with the relevant error context. It may also trigger specific **Consume Effects** to ensure the local state is cleaned up or reverted to a consistent state following the failure.

## 4. Key Advantages

### 🛡️ Isolation

The `TakeoffOrchestrator` in the receiving tab remains completely isolated from external window events. It is never directly manipulated or re-triggered by broadcasts. This prevents recursive side-effect loops and ensures that logic is only executed exactly where the user initiated it.

### 🤝 No Master-Slave / Proxy Relationship

By removing the proxy-based approach, the architecture eliminates the "Single Point of Failure" common in split-window systems. Both tabs are independent peers and can perform the Takeoff process.

### ⚡ Efficiency

Cross-tab synchronization is handled by lightweight "Consume" actions that update local UI state and notify services to refresh data.

## 5. Component Responsibilities

| Component                 | Responsibility                                                                                                                  |
| :------------------------ | :------------------------------------------------------------------------------------------------------------------------------ |
| **TakeoffOrchestrator**   | Core business and data-access logic. Runs **only** in the tab where the process started.                                        |
| **Broadcast Effects**     | Signals the window boundary when the local Orchestrator changes status (**Start, Success, Failed**).                            |
| **Split-Window Reducers** | **The unique entry point for consumption.** Handles the `isProcessing` state to trigger UI blocking (spinners).                 |
| **Consume Effects**       | Triggered by the Reducer in the Consumer tab to sync data (e.g., refreshing the Audit Trail) only after a successful broadcast. |
| **UI Components**         | Presentational layers that visually react to the Reducer (spinners, toasts, disabled states).                                   |

## 6. Resilience & Error Handling

- **Decoupled Execution:** Since the Broadcaster does not trigger the Consumer's orchestrator, the two tabs remain logically isolated.
