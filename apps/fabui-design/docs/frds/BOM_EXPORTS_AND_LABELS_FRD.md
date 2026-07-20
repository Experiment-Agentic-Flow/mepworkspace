# **1. Initiative Definition**

**Related FRDs:** Shop floor navigation, kanban, focus view entry, 3D measurement toggles, color-coded dimensions, adjoining assembly ghosting, and split-pane 3D viewing are specified in [`SHOP_FLOOR_INTERFACE_FRD.md`](SHOP_FLOOR_INTERFACE_FRD.md). This document covers BOM data consumption, exports, labels, and procurement workflows.

### **1a. Overview**

The BOM, Exports & Labels epic delivers the primary data consumption and output capabilities of the Work Package (WP) focus view in the Corsa fabrication platform. It introduces a linked Bill of Materials (BOM) data grid with 3D viewer integration, role-differentiated CSV export workflows (Cut List and Procurement), assembly label generation with QR codes, and Pipe Server API integration. Together these features close the loop between digital model preparation and physical shop-floor execution.

### **1b. Problem Statement**

Today, shop workers and material managers lack a unified digital interface to extract actionable data from work packages. Cut lists are prepared manually or via disconnected tools, procurement reports require re-keying BOM data into spreadsheets, and assembly labels are produced through ad-hoc printing workflows with no link back to the 3D model. This creates data duplication errors, delays material procurement, and forces field crews to interpret assemblies without 3D visual context. Customers using Pipe Server must manually configure data sources for each work package, adding setup overhead.

### **1c. Goals**

- **Centralize BOM consumption:** Make the BOM data grid the primary use case of the WP focus view, with interactive 3D linking.
- **Digitize export workflows:** Provide one-click Cut List and Procurement exports in standardized CSV format directly from the platform.
- **Enable role-appropriate access:** Ensure shop workers see only cut list data while office users access both cut list and procurement exports.
- **Bridge digital-to-physical:** Generate QR-coded assembly labels at "Release to Shop" that link directly to the 3D model view.
- **Streamline Pipe Server integration:** Expose a machine-readable API so Pipe Server can ingest BOM data without manual file preparation.

### **1d. Success Metrics**

- **Export adoption:** 70% of active Workshop Superintendents use at least one export feature within 30 days of release.
- **Time-to-cut-list:** 80% reduction in time from WP finalization to cut list availability compared to manual preparation.
- **Label accuracy:** 99% of printed labels contain correct assembly data (measured via QC spot-checks during pilot).
- **Pipe Server setup time:** 50% reduction in per-WP configuration time for Pipe Server customers (**Inferred**).
- **Procurement turnaround:** 40% reduction in time from BOM finalization to purchase order submission (**Inferred**).

### **1e. Out of Scope**

- **Spool map export** — Shelved; not being pursued in this release.
- **Automated material reservation/ordering** — No ERP integration for automatic PO creation.
- **ERP/procurement system integration** — CSV download only; no direct system-to-system integration.
- **Pipe Server UI customization** — Pipe Server manages its own UI; Corsa only provides data.
- **Barcode (vs QR code) support** — QR codes only for MVP.
- **Printer driver management** — Out of platform scope; assumes compatible hardware.
- **Custom export format builder** — Formats are pre-defined; no user-configurable templates.
- **Direct printer configuration from the app** — Printing uses OS-level print dialog or label printer drivers.

---

# **2. Users & Usage Context**

### **2a. Personas**

| Name/Role                        | Description                                                  | Goals                                                                                     | Needs                                                                         | Pain Points                                                            | Behaviors                                                                        | Environment/Constraints                                          |
| -------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Workshop Superintendent (WS)** | Manages exports and label printing for the fabrication shop. | Produce accurate cut lists and procurement reports; ensure labels are printed at release. | Access to both export types, bulk label printing, QR verification.            | Manual data re-entry for exports; disconnected label workflows.        | Uses the WP focus view daily; triggers exports and printing.                     | Office with desktop; access to label printers.                   |
| **Shop Worker (SW)**             | Consumes cut lists and uses labels during fabrication.       | Get correct cut dimensions and assembly context quickly.                                  | Filtered BOM view, cut list access, scannable QR labels on assemblies.        | Unclear material groupings; no link from label to 3D model.            | Works from printed cut lists and labels on shop floor; scans QR codes on tablet. | Shop floor; tablet/phone for QR scanning; label printers nearby. |
| **Material Manager (MM)**        | Uses procurement exports for purchasing materials.           | Generate accurate procurement reports categorized by material type.                       | Procurement CSV with pipes, fittings, accessories categorized; BOM filtering. | Manual extraction of quantities from models; error-prone spreadsheets. | Exports procurement data weekly; shares with suppliers.                          | Office environment; ERP/spreadsheet tools.                       |
| **Production Manager (ProdM)**   | Oversees export access and fabrication process flow.         | Ensure correct personnel have appropriate export access; monitor release pipeline.        | Role-based access controls; visibility into label generation status.          | No centralized control over who can access procurement vs cut data.    | Reviews WP status; manages license assignments.                                  | Office; admin dashboards.                                        |

### **2b. User Journeys / Workflows**

1. **BOM Review:** WS or SW opens the WP focus view. The BOM data grid loads with all assembly items. User filters by material and size to focus on a pipe category. Clicking a row highlights the corresponding element in the 3D viewer.

2. **Cut List Export:** WS clicks "Cut List" button in the WP focus view. A modal displays the formatted cut list data (assembly numbers, sizes, materials, lengths). WS reviews and clicks "Download CSV." The file is saved locally or shared via email/messaging.

3. **Procurement Export:** MM clicks "Procurement" button in the WP focus view. A modal displays categorized BOM data (pipes, fittings, accessories). MM downloads CSV and imports into procurement workflow.

4. **Assembly Label Printing:** WS changes WP status to "Release to Shop." System generates labels for all assemblies. WS can also select specific assemblies and print on-demand. Labels include QR codes linking to the 3D assembly view.

5. **QR Code Scanning:** SW on the shop floor scans the QR code on an assembly label with a tablet. The browser opens directly to the assembly's 3D model view, showing spatial context.

6. **Pipe Server Data Ingestion:** Pipe Server calls the Corsa API, requesting BOM data for a specific WP. The system returns structured BOM data. Pipe Server performs its own categorization and generates machine-specific cut instructions.

### **2c. High-Level Use Cases**

| Use Case                           | Description                                                                               | Priority (P0/P1/P2) |
| ---------------------------------- | ----------------------------------------------------------------------------------------- | ------------------- |
| **BOM Data Grid Display**          | Display BOM as the primary data grid in the WP focus view with filtering and grouping.    | P0                  |
| **BOM-to-3D Linking**              | Click a row in the BOM grid to highlight the corresponding element in the 3D viewer.      | P0                  |
| **Cut List Export**                | Generate and download a CSV cut list from the WP or assembly level.                       | P0                  |
| **Procurement Export**             | Generate and download a CSV procurement report categorized by material type.              | P0                  |
| **Role-Based Export Access**       | Restrict procurement export to office roles; allow cut list for all users.                | P0                  |
| **Assembly Label Generation**      | Generate labels with QR codes at "Release to Shop" status.                                | P0                  |
| **On-Demand Label Printing**       | Select specific assemblies and print their labels.                                        | P1                  |
| **Bulk Label Printing**            | Print all labels for a WP at once.                                                        | P1                  |
| **Pipe Server API Integration**    | Expose BOM data via API for Pipe Server ingestion.                                        | P1                  |
| **Data Grid Grouping & Totals**    | Group BOM items by material/size and show total length calculations.                      | P1                  |
| **Assembly Selection Interface**   | Search/scroll interface for selecting assemblies (up to 50 per WP) for printing.          | P1                  |
| **Schedule View Toggle**           | Toggle between pipe schedule and hanger schedule views (auto-hide irrelevant columns).    | P2                  |
| **N1/N2 Pipe End Data**            | Display pipe end connection info in the data grid.                                        | P2                  |
| **Random Length & Cut Tolerances** | Add random-length tolerances to BOM line items for cut list processing (e.g., +6 inches). | P1                  |

---

# **3. Requirements**

### **3a. Functional Requirements**

**BOM Data Grid (P0)**

- **REQ-01:** The system shall display the Bill of Materials as the primary data grid in the Work Package focus view.
- **REQ-02:** The system shall link the BOM data grid to the 3D viewer such that clicking a row highlights the corresponding element in the 3D model.
- **REQ-03:** The system shall support filtering the BOM data grid by material, size, and type.
- **REQ-04:** The system shall support grouping BOM items by material and size with automatic total length calculations per group.
- **REQ-05:** The system shall hide fields irrelevant to shop users (e.g., WP identifiers) when viewed by the Shop Worker role.
- **REQ-06:** The system shall display pipe length for each item in the BOM data grid.
- **REQ-07:** The system shall display N1/N2 pipe end connection information in the data grid columns (not in the 3D model).
- **REQ-08:** The system shall display assembly tags/labels in the spool map view. _(See also `SHOP_FLOOR_INTERFACE_FRD.md` REQ-22.)_

**Cut List Export (P0)**

- **REQ-09:** The system shall provide a dedicated "Cut List" button in the Work Package focus view.
- **REQ-10:** Clicking the "Cut List" button shall open a modal displaying data in a pre-defined cut list format containing: assembly numbers, sizes, materials, and lengths.
- **REQ-11:** The system shall allow the cut list to be downloaded as a CSV file.
- **REQ-12:** The cut list export shall be available at both the Work Package level and the individual assembly level.
- **REQ-13:** For manual processes (standard chop saw), the cut list shall group items by material and size and show total lengths per category.

**Procurement Export (P0)**

- **REQ-14:** The system shall provide a dedicated "Procurement" button in the Work Package focus view, visually distinct from the Cut List button.
- **REQ-15:** Clicking the "Procurement" button shall open a modal displaying a structured digital report from the BOM with items categorized as pipes, fittings, and accessories based on existing property data.
- **REQ-16:** The system shall allow the procurement report to be downloaded as a CSV file.

**Role-Based Export Access (P0)**

- **REQ-17:** Office users (Workshop Superintendent, Material Manager) shall have access to both Cut List and Procurement export buttons.
- **REQ-18:** Shop Workers shall have access to the Cut List export button only; the Procurement button shall not be visible or accessible to them.
- **REQ-19:** Access differentiation shall be controlled by license type / role type assignments.

**Assembly Labels & Printing (P0/P1)**

- **REQ-20:** The system shall generate assembly labels when a Work Package transitions to "Release to Shop" status (status-driven printing). _(P0)_
- **REQ-21:** Each label shall contain: assembly name, service name, pipe lengths, company info, project number, WP number, and assembly number. _(P0)_
- **REQ-22:** Each label shall include a QR code that links to the specific assembly in the 3D model view. _(P0)_
- **REQ-23:** The system shall support on-demand printing where a user selects specific assemblies and triggers print. _(P1)_
- **REQ-24:** The system shall support bulk printing of all labels for a Work Package at once. _(P1)_
- **REQ-25:** The system shall support individual assembly label printing. _(P1)_
- **REQ-26:** The system shall provide an assembly selection interface with search functionality and a scrollable list (supporting up to 50 assemblies per WP). _(P1)_

**Pipe Server Integration (P1)**

- **REQ-27:** The system shall expose an API endpoint that allows Pipe Server to read BOM data for specific Work Packages.
- **REQ-28:** The system shall redirect Pipe Server to the correct data sources based on the requested WP context.

**Schedule Toggle (P2)**

- **REQ-29:** The system shall support toggling between pipe schedule and hanger schedule views, automatically hiding/showing columns relevant to each schedule type.

**Random Length & Cut Tolerances (P1)**

- **REQ-30:** The system shall provide an **"Add Random Length"** action on the BOM data grid, allowing users to append a length tolerance (e.g., 6 inches) to a selected line item or group of line items.
- **REQ-31:** Random length values shall be stored on the BOM line item and reflected in cut list export output.
- **REQ-32:** The system shall display the adjusted length (base length + random length tolerance) in the BOM grid when a tolerance is applied.
- **REQ-33:** Random length shall be optional per line item; items without a tolerance shall export with their base length only.
- **REQ-34:** Office users (Workshop Superintendent, Material Manager) shall have access to add and edit random length values; Shop Workers shall see the adjusted lengths in read-only form.

### **3b. Non-Functional Requirements**

- **Performance:** The BOM data grid shall load and render up to 500 line items within 2 seconds on standard hardware. Filtering and grouping operations shall complete within 500ms.
- **Usability:** Export modals shall display formatted preview data before download, allowing users to verify content without opening the CSV externally.
- **Accessibility:** Export buttons and label printing controls shall be keyboard-navigable with proper ARIA labels.
- **Reliability:** CSV export generation shall succeed with 99.5% reliability. Failed exports shall display a clear error message with retry option.
- **Security:** Procurement data shall never be served to sessions authenticated with Shop Worker credentials, enforced at both UI and API layers.
- **Print Compatibility:** Labels shall be formatted for standard thermal label printers (Zebra-compatible) at common label dimensions.

### **3c. Technical Dependencies**

#### **Data Requirements**

- **Key Entities:** BOM Item, Cut List Record, Procurement Line Item, Assembly Label.
- **Major Fields (BOM Item):** assemblyId, assemblyNumber, material, size, type, length, n1Connection, n2Connection, serviceName.
- **Major Fields (Label):** assemblyName, serviceName, pipeLengths, companyInfo, projectNumber, wpNumber, assemblyNumber, qrCodeUrl.
- **Validation:** Export modal data must match current BOM state; labels must reference finalized (released) assemblies only.

#### **Integration Requirements**

- **Systems Involved:** Corsa Backend API, Pipe Server (external), 3D Viewer Component, Label Printer Hardware (Zebra-compatible).
- **Purpose:** Serve BOM data to internal UI and external Pipe Server; generate printable labels; synchronize grid selection with 3D highlighting.
- **Triggers:** User clicks export button; WP transitions to "Release to Shop"; Pipe Server sends API request; user clicks BOM row.
- **Error Handling:** API failures surface user-friendly messages; Pipe Server receives standard HTTP error codes with retry guidance.

#### **Platform / Infrastructure Constraints**

- **State Management:** BOM grid state (filters, grouping, selection) shall use NgRx or Angular signals depending on scope (local vs shared).
- **Export Generation:** CSV generation shall occur client-side for cut lists; procurement exports may require server-side aggregation if data volume exceeds client limits.
- **QR Code Generation:** QR codes shall encode deep-link URLs to the assembly 3D view; generation can be client-side using a standard QR library.

### **3d. Epics**

| Epic                                  | Description                                                                                                                     | Goals Supported                    | Related Use Cases                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **1. BOM Data Grid & Visualization**  | Linked data grid with filtering, grouping, total calculations, schedule toggles, and 3D viewer integration.                     | Centralize BOM consumption         | BOM Data Grid Display, BOM-to-3D Linking, Data Grid Grouping & Totals, Schedule View Toggle, N1/N2 Data |
| **2. Cut List Export**                | Cut list button, modal with formatted preview, CSV download at assembly-level and WP-level.                                     | Digitize export workflows          | Cut List Export                                                                                         |
| **3. Procurement Export**             | Procurement button, modal with categorized format, CSV download with material categorization.                                   | Digitize export workflows          | Procurement Export                                                                                      |
| **4. Role-Based Export Access**       | Office vs shop access control for export buttons, license type differentiation.                                                 | Enable role-appropriate access     | Role-Based Export Access                                                                                |
| **5. Assembly Label Generation**      | Label layout design, QR code generation, "Release to Shop" trigger, bulk/individual/on-demand printing workflows.               | Bridge digital-to-physical         | Assembly Label Generation, On-Demand Printing, Bulk Printing                                            |
| **6. Pipe Server Integration**        | API data ingestion endpoint, data source redirection for WPs, authentication and rate limiting.                                 | Streamline Pipe Server integration | Pipe Server API Integration                                                                             |
| **7. Random Length & Cut Tolerances** | "Add Random Length" action on BOM grid, tolerance storage per line item, adjusted length display, inclusion in cut list export. | Digitize export workflows          | Random Length & Cut Tolerances                                                                          |

### **3e. High-Level Acceptance Criteria**

- A user opening the WP focus view sees the BOM data grid as the primary content area, with all assembly items listed.
- Clicking a BOM row in the grid highlights the corresponding pipe/fitting in the 3D viewer; clicking elsewhere de-highlights.
- A user can filter the BOM grid to show only "3-inch copper pipe" and see a grouped total length calculation.
- A Workshop Superintendent sees both "Cut List" and "Procurement" buttons; a Shop Worker sees only "Cut List."
- Clicking "Cut List" opens a modal showing assembly numbers, sizes, materials, and lengths in a formatted table; clicking "Download CSV" saves the file.
- Clicking "Procurement" opens a modal with items categorized into pipes, fittings, and accessories; CSV download works correctly.
- When a WP is moved to "Release to Shop," labels are generated for all assemblies with correct content and a scannable QR code.
- Scanning a QR code on a printed label opens the browser directly to that assembly's 3D model view.
- A user can select 5 of 50 assemblies via the search/scroll interface and print only those labels.
- Pipe Server can call the API with a WP identifier and receive structured BOM data in the documented response format.
- A user can select a BOM line item, click "Add Random Length," enter a tolerance (e.g., 6 inches), and see the adjusted length reflected in the grid and in the cut list CSV export.

---

# **4. Delivery Plan**

### **4a. Release Plan / Phasing**

- **Phase 1 — BOM Foundation (Sprint 1–2):**
  - BOM data grid in WP focus view (REQ-01, REQ-03, REQ-06)
  - 3D viewer linking (REQ-02)
  - Basic filtering and grouping (REQ-04)

- **Phase 2 — Exports MVP (Sprint 3–4):**
  - Cut List button, modal, and CSV download (REQ-09 through REQ-13)
  - Procurement button, modal, and CSV download (REQ-14 through REQ-16)
  - Role-based button visibility (REQ-17 through REQ-19)

- **Phase 3 — Labels & Printing (Sprint 5–6):**
  - Label generation at "Release to Shop" (REQ-20 through REQ-22)
  - On-demand and bulk printing (REQ-23 through REQ-26)
  - Printer compatibility validation

- **Phase 4 — Integration & Polish (Sprint 7–8):**
  - Pipe Server API endpoint (REQ-27, REQ-28)
  - N1/N2 data display (REQ-07)
  - Schedule view toggle (REQ-29)
  - Field-hidden columns for shop users (REQ-05)
  - Assembly tags in spool map (REQ-08)

- **Phase 5 — Random Length (Sprint 9):**
  - "Add Random Length" action on BOM grid (REQ-30 through REQ-34)
  - Cut list export includes adjusted lengths
  - Role-based edit vs read-only access for shop users

---

# **5. Supporting Information**

### **5a. Assumptions**

- The existing Work Package and Assembly data model provides all necessary BOM fields (material, size, length, type, connections).
- Label printers (Zebra or compatible) are available on-site and accessible from the user's workstation via OS-level print services.
- QR code deep-links resolve to a publicly accessible (authenticated) URL for the assembly 3D view.
- Pipe Server team will provide API contract requirements and participate in integration testing.
- The procurement export format will be finalized with the Materials team before Phase 2 development begins.

### **5b. Dependencies**

- **Internal Teams:** 3D Viewer component team (click-to-highlight API), Auth/Licensing team (role-based access controls), Backend API team (export and Pipe Server endpoints).
- **External Systems:** Pipe Server (API consumer), Label printer hardware (Zebra), QR code scanning capability on shop floor devices.
- **Data Dependencies:** Complete BOM data populated during assembly creation; "Release to Shop" status transition implemented in WP workflow.

### **5c. Risks & Mitigations**

| Risk                                                          | Probability | Impact | Mitigation                                                                                                 | Human Review |
| ------------------------------------------------------------- | ----------- | ------ | ---------------------------------------------------------------------------------------------------------- | ------------ |
| Procurement export format undefined — may delay Phase 2       | High        | Medium | Begin materials team interviews in Phase 1; use placeholder format for development.                        | Yes          |
| Label printer incompatibility with generated format           | Medium      | High   | Research Zebra printer models in pilot shops during Phase 1; validate label dimensions early.              | Yes          |
| Pipe Server API contract changes during development           | Medium      | Medium | Define API contract with versioning in Phase 1; use contract-first development with OpenAPI spec.          | No           |
| Large BOM datasets (500+ items) cause grid performance issues | Medium      | Medium | Implement virtual scrolling and server-side pagination; test with realistic data volumes.                  | No           |
| QR code URLs become invalid after system updates              | Low         | High   | Use permanent URL scheme with redirect layer; include version-independent identifiers.                     | No           |
| Role-based access bypass via direct API calls                 | Low         | High   | Enforce access control at API layer (not just UI); add integration tests for unauthorized access attempts. | No           |

### **5d. Open Questions**

- **Procurement format:** What exact columns, categories, and groupings does the materials/procurement team require? (Needs stakeholder input before Phase 2.)
- **Printer hardware:** Which specific Zebra printer models are currently deployed at customer sites? What label dimensions are standard?
- **Pipe Server authentication:** How will Pipe Server authenticate to the Corsa API? Service account, API key, or OAuth client credentials?
- **Label reprinting:** If an assembly is modified after "Release to Shop," should labels be automatically regenerated or require manual reprinting?
- **Offline QR access:** If a shop worker scans a QR code without internet connectivity, what fallback experience should be provided?
- **Cut list sharing:** Should the platform support direct email/messaging of cut list CSVs, or is browser download sufficient for MVP?
- **Random length in 3D model:** Does adding a random length tolerance need to be reflected in the 3D model visualization, or is a BOM data grid update sufficient for MVP?

### **5e. Source**

Product/UX Workshop June 9–10, 2026 — Participants: Ian Struthers, Christian Abendschein, Pablo Borgstein, Ryan Vander Plaats.
