/**
 * Mirrors: UrlQueryParam.cs
 */
export interface IUrlQueryParam {
  name: string;
  value: string;
}

/**
 * Mirrors the Users.UserList entry from environment JSON.
 *
 * JSON schema:
 *   "CompanyName":     "ProjectOwner",
 *   "CredentialsKey":  "E2E:TestUserPassword",   ← Azure App Config key for password
 *   "Password":        "",                        ← resolved at runtime; empty in JSON
 *   "RegionIndustryId":"ProjectOwner",
 *   "UserAccountType": "automation",
 *   "UserName":        "E2E:TestUserUserName"     ← Azure App Config key for username
 *
 * When useAzureAppConfig=true:
 *   - UserName field holds the KEY in Azure App Config whose VALUE is the actual email.
 *     After resolution, userName holds the actual email.
 *   - CredentialsKey field holds the KEY in Azure App Config whose VALUE is the actual password.
 *     After resolution, password holds the actual password.
 */
export interface ILogin {
  /** Company / role identifier, e.g. "ProjectOwner" */
  companyName: string;
  /**
   * Azure App Config key for the password, e.g. "E2E:TestUserPassword".
   * Used during resolution; password field is populated from this key's value.
   */
  credentialsKey: string;
  /** Resolved at runtime — empty in JSON source */
  password: string;
  /** User role identifier used to look up a login, e.g. "ProjectOwner" */
  regionIndustryId: string;
  /** Account type, e.g. "automation" */
  userAccountType: string;
  /**
   * Before resolution: Azure App Config key for the username, e.g. "E2E:TestUserUserName".
   * After resolution: the actual email address.
   */
  userName: string;
  /**
   * Optional display name as shown by the application (e.g. "Ajit CA Electrical").
   *
   * This field is intentionally **not read** by test assertions. The canonical
   * source for the authenticated user's display name is the auth token file —
   * use `extractDisplayName(AUTH_FILE)` from `src/Auth/token-helper.ts` instead.
   * That function reads `mepauthenticate.token.name` from the Playwright
   * storageState, which always reflects the actual account regardless of who
   * runs the automation.
   *
   * The field is retained in the interface for documentation purposes and for
   * any tooling that may need to render a human-readable label alongside the
   * environment config (e.g. CLI scripts, reports).
   */
  displayName?: string;
  additionalUrlQueryParams?: IUrlQueryParam[];
}

export interface IMongoDbSettings {
  databaseName: string;
}

export interface IMepAuthorizationSettings {
  transformClaims: boolean;
}

/**
 * Request body sent to POST /tc/api/2.0/projects.
 */
export interface ICreateProjectRequest {
  id: string | null;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  licenseId: string;
}

/**
 * Fields surfaced in the Create / Edit Project modal in the UI.
 *
 * Distinct from `ICreateProjectRequest` because:
 *   - Dates are stored as the literal "MM/DD/YYYY" string the date picker
 *     displays, not as the ISO timestamp the API returns.
 *   - `licenseId` is set by the backend (derived from the authenticated user)
 *     and is never editable in the form.
 *   - The form has an optional "Invite Others" field; the current automation
 *     leaves it empty by design (inviting requires a real user) so it is not
 *     part of the round-trip assertion shape.
 */
export interface IProjectFormFields {
  readonly name: string;
  readonly description: string;
  /** Format the date picker renders: "MM/DD/YYYY" (e.g. "05/11/2026"). */
  readonly startDate: string;
  /** Format the date picker renders: "MM/DD/YYYY". */
  readonly endDate: string;
}

/**
 * Shape of a Project resource returned by the Projects API (GET response).
 * Note: the API normalises dates to midnight UTC and nests license details.
 */
export interface IProject {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly license?: {
    readonly id: string;
    readonly [key: string]: unknown;
  };
}

/**
 * Request body sent to POST /estimatedata/estimateorchestrator/estimate.
 *
 * This is the same orchestrator payload the HCUI app uses when the user
 * clicks "Create Estimate" in the UI; we replicate the minimal shape needed
 * to seed a test estimate inside an existing Project.
 */
export interface ICreateEstimateRequest {
  readonly transactionId?: string;
  readonly isNewProject: boolean;
  readonly correlationId: string;
  readonly templateEstimateId?: string;
  readonly newEstimate: {
    readonly name: string;
    readonly region?: unknown;
    readonly industry?: unknown;
    readonly estimatorName?: string;
    readonly [key: string]: unknown;
  };
  /**
   * Owning project's id. Optional because when `isNewProject` is true the
   * orchestrator generates the project itself; sending an empty string
   * here makes the saga treat it as a literal id and skip the create
   * step. Mirrors the production `projectInfo.projectId` shape from
   * `manage-estimate.component.ts` which leaves the field `undefined` in
   * that path.
   */
  readonly projectId?: string;
  readonly projectName: string;
  readonly trimbleConnectLicenseId: string;
  readonly customerForestId?: string;
  readonly options?: Readonly<Record<string, unknown>>;
}

/**
 * Fields surfaced in the Create / Edit Estimate modal in the UI.
 *
 * All dropdown values are stored as the option label text exactly as it
 * appears in the UI (e.g. "Electrical", "Hours"). Confirm each value via
 * an ARIA snapshot of the Create Estimate modal before running the test.
 *
 * submitByDate is stored as "MM/DD/YYYY" matching the date picker format.
 * projectName is the display label of the project in the project dropdown.
 */
export interface IEstimateFormFields {
  readonly name: string;
  /** User-visible estimate identifier, e.g. "EST-abc123". */
  readonly estimateId: string;
  /** Dropdown option label, e.g. "Electrical". When omitted, the modal default is kept. */
  readonly industry?: string;
  /** Dropdown option label, e.g. "Hours". When omitted, the modal default is kept. */
  readonly laborUnits?: string;
  /** Dropdown option label, e.g. "Imperial". TODO: confirm valid option. */
  readonly measurementUnits: string;
  /** Dropdown option label, e.g. "Draft". When omitted, the modal default is kept. */
  readonly status?: string;
  /** Format the date picker renders: "MM/DD/YYYY". */
  readonly submitByDate: string;
  /**
   * Display label of the project as shown in the project dropdown.
   * When omitted, `fillForm()` clicks the "Create New Project" footer button
   * so the HCUI orchestrator creates the Connect project together with the
   * estimate (the only path that works for freshly-created Connect projects).
   */
  readonly projectName?: string;
}

/**
 * Shape of an Estimate resource returned by the Estimates API.
 *
 * Only the fields that test code actively reads are typed. The wire
 * response carries many additional properties (status, currency, etc.); they
 * are accessible via the open-ended index signature but not part of the
 * typed contract.
 *
 * `id` and `name` are always populated on successful create/get; everything
 * else is optional because the saga back-fills some fields asynchronously
 * (e.g. `projectId` lags when `isNewProject: true`).
 */
export interface IEstimate {
  readonly id: string;
  readonly name: string;
  readonly projectId?: string;
  readonly projectName?: string;
  readonly estimatorName?: string;
  readonly estimateId?: string;
  readonly industry?: string;
  readonly laborUnits?: string;
  readonly measurementUnits?: string;
  readonly status?: string;
  /** ISO timestamp or date string for the submit-by date, e.g. "2026-06-12T00:00:00Z". */
  readonly submitByDate?: string;
  /** ISO timestamp or date string for when the estimate was created, e.g. "2026-05-15T00:00:00Z". */
  readonly createdDate?: string;
  readonly [key: string]: unknown;
}

/**
 * Shape of an Estimate Line Item returned by POST .../components/create.
 *
 * Same trimming-down rationale as `IEstimate`: only the fields the test
 * uses (id, estimateId, itemDescription, quantity, count) are typed.
 */
export interface IEstimateLineItem {
  readonly id: string;
  readonly estimateId: string;
  readonly itemDescription?: string;
  readonly quantity?: number;
  /**
   * Component rows attached to an assembly parent. Returned by the
   * assembly takeoff POSTs (`/v2/assemblylineitem`,
   * `/v2/assemblylineitem/update`) and used by the cleanup path to
   * stash every line-item id created during the test.
   *
   * Self-referential by design — child line items have the same
   * shape as the parent (orchestrator returns nested
   * `IEstimateLineItem` objects). Typing this explicitly here is
   * what lets the `stashIdsForCleanup` helper iterate children
   * without an inline `as readonly { id?: unknown }[]` cast that
   * would otherwise be needed to escape the `unknown`-typed index
   * signature below.
   */
  readonly children?: readonly IEstimateLineItem[];
  readonly [key: string]: unknown;
}

/**
 * Request body sent to POST /takeofforchestrators/takeofforchestrator/delete
 * to remove one or more estimate line items (and any linked annotation
 * groups) from an estimate.
 *
 * Used by the line-item cleanup helper that backs the audit-trail-driven
 * Step 7 of HON-38253. Always include matching annotationGroupIdList
 * entries (or empty arrays) so the saga can clean up annotations.
 */
export interface IDeleteLineItemsRequest {
  readonly estimateLineItemIdList: readonly string[];
  readonly annotationGroupIdList: readonly string[];
  readonly estimateId: string;
  readonly correlationId: string;
  readonly transactionId?: string;
}

/**
 * Shape of a Custom Library content list returned by
 * `POST /contentlistmanager/contentlist/lists`.
 *
 * Mirrors the product-side `ContentList` interface
 * (`libs/shared/content/list-management/model/src/lib/content-list.model.ts`)
 * — we type only the fields tests actively read so the schema stays narrow
 * and the open-ended index signature absorbs the rest of the response.
 *
 * Why this lives next to `IEstimate` / `IProject`
 *   The List Management service is hosted on the same MEP Platform Services
 *   origin (`https://<env>-services.trimbleplatform.ninja`) that powers
 *   Estimates and Projects — the front-end factory at
 *   `libs/shared/content/list-management/tokens.ts` composes the base URL as
 *   `${PLATFORM_SERVICES_URI}/contentlistmanager`. We reuse the existing
 *   `estimatesApiBaseUrl` for the host, so the Custom Library resource is
 *   architecturally a sibling of Estimate / Project rather than a third
 *   service tier.
 */
export interface ICustomLibraryList {
  readonly id: string;
  readonly description: string;
  readonly parentId: string | null;
  readonly hasChildren?: boolean;
  readonly isSeeded?: boolean;
  readonly orderKey?: number;
  readonly [key: string]: unknown;
}

/**
 * Request body for `POST /contentlistmanager/contentlist/lists`.
 *
 * The Custom Library category constant is `"Estimating:ItemLibrary"` —
 * verified against
 * `libs/shared/estimating/content-provider/item-library/feature/src/lib/`
 * `search-config/item-library-search-config.factory.ts` line 25
 * (`private readonly ITEM_LIBRARY_CATEGORY = 'Estimating:ItemLibrary'`).
 * The search adapter filters list lookups by this category, so any list
 * created under a different category will not surface in the Items-tab
 * "Custom Library" provider search.
 *
 * `parentId: null` makes the list a top-level entry in the user's Custom
 * Library section — mirrors the `parentId: null` used by the Trimble
 * Library bootstrap in `TrimbleContentExplorerService.createList()`.
 */
export interface ICreateCustomLibraryListRequest {
  readonly categories: readonly string[];
  readonly description: string;
  readonly parentId: string | null;
}

/**
 * Shape of a Custom Library item returned by
 * `POST /contentlistmanager/contentlist/lists/{listId}/items`.
 *
 * Mirrors the product-side `ContentListItem` interface
 * (`libs/shared/content/list-management/model/src/lib/content-list-item.model.ts`).
 * `itemProps` is the polymorphic property bag whose shape depends on the
 * owning list's category — for `Estimating:ItemLibrary` items the bag
 * carries unit price, labor hours, measure type, etc. (see
 * `ICreateCustomLibraryItemRequest` for the writable subset we send).
 */
export interface ICustomLibraryItem {
  readonly id: string;
  readonly listId: string;
  readonly description: string;
  readonly source?: string;
  readonly sourceIdentifier?: string;
  readonly orderKey?: number;
  readonly itemProps: Readonly<Record<string, unknown>>;
  readonly [key: string]: unknown;
}

/**
 * Request body for `POST /contentlistmanager/contentlist/lists/{listId}/items`.
 *
 * The `itemProps` shape mirrors `ItemLibraryListItemResolver.resolveNewItem()`
 * (`libs/shared/estimating/content/item-library/feature/src/lib/services/`
 * `item-library-list-item.resolver.ts`) — that resolver is the canonical
 * source of truth for what the front-end sends when a user creates a new
 * Custom Library item via the UI. `measureType` is the per-item count /
 * length discriminator (`"count"` or `"length"`); the rest are pricing /
 * labor defaults the audit-trail row inherits when the item is taken off.
 *
 * `source` is `"ItemLibrary"` (matches `Catalog.ItemLibrary` in
 * `libs/data-models/estimate-models/src/lib/models/catalog.ts`). This is the
 * discriminator the audit-trail Source column reads to render
 * "Custom Library" via the
 * `apps/hcui/src/assets/i18n/en-US.json` → `"CustomLibrary": "Custom Library"`
 * mapping.
 */
export interface ICreateCustomLibraryItemRequest {
  readonly description: string;
  readonly source: string;
  /**
   * Non-empty identifier the List Management backend uses as the row key
   * in its source-relocation logic (an item with the same `source` +
   * `sourceIdentifier` pair is treated as a duplicate / relocation
   * candidate). Required by server-side validation even though the
   * TypeScript `ContentListItem` model marks it optional — the backend
   * rejects the POST with `'Source Identifier' must not be empty.`
   * when the field is missing or blank.
   *
   * For test-only Custom Library items we set this to a fresh UUID per
   * item. The Items-tab takeoff flow uses `item.id` (not
   * `sourceIdentifier`) to load catalog details for non-favorites
   * results, so the UUID value is purely a backend constraint and has
   * no observable effect on the takeoff path under test.
   */
  readonly sourceIdentifier: string;
  readonly itemProps: {
    readonly catalogNumber: string;
    readonly material: string;
    readonly manufacturer: string;
    readonly itemType: string;
    readonly size: string;
    readonly unitPrice: number;
    readonly discountMultiplier: number;
    readonly netPrice: number;
    readonly priceQuantity: number;
    readonly laborHours: number;
    readonly laborQuantity: number;
    /** `"count"` or `"length"` — the count/length discriminator. */
    readonly measureType: "count" | "length";
    readonly labor2Hours: number;
    readonly labor3Hours: number;
    readonly necaNormal: number;
    readonly necaDifficult: number;
    readonly necaVeryDifficult: number;
  };
}

/**
 * Mirrors the product-side `UnitOfMeasure` interface
 * (`libs/shared/estimating/drawing-scales/model/src/lib/models/uom-model.ts`).
 *
 * Surfaced as a top-level type because both {@link IScale} (drawings) and
 * future scale-aware test code (e.g. the graphical takeoff seed) carry
 * this shape verbatim.
 */
export interface IUnitOfMeasure {
  readonly id: string;
  readonly name: string;
  readonly abbreviation: string;
  readonly isMetric: boolean;
}

/**
 * Mirrors the product-side `ScaleType` enum
 * (`libs/shared/estimating/drawing-scales/model/src/lib/models/scale-type.ts`).
 *
 * Values are numeric and match the wire format the platform expects on
 * `POST /drawings/scales` and the JSON-Patch body for
 * `PATCH /drawings/drawing/scale/{id}`.
 */
export const SCALE_TYPE_METRIC = 0;
export const SCALE_TYPE_IMPERIAL = 1;
export const SCALE_TYPE_CUSTOM = 2;
export const SCALE_TYPE_CALIBRATED = 3;
export const SCALE_TYPE_NO_SCALE = 4;

/**
 * Sentinel value the platform uses for unscaled drawings. Mirrors
 * `NOT_SET_SCALE_ID` in
 * `libs/shared/estimating/drawing-scales/model/src/lib/models/scale.model.ts`.
 *
 * The seed spec writes this into the `scaleId` field of the initial
 * `IDocumentToConvert` payload before the real scale is applied via the
 * `Scales` create + `Drawings` scale-patch sequence.
 */
export const NOT_SET_SCALE_ID = "Not Set";

/**
 * Mirrors the product-side `Scale` interface
 * (`libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model.ts:4-19`).
 *
 * Only the fields the seed spec actively writes or reads are required;
 * the open-ended index signature absorbs the rest of the wire response
 * (createdOn, createdBy, identifier, drawingId, etc.).
 *
 * `scaleType` is one of the `SCALE_TYPE_*` numeric constants above
 * (kept un-narrowed to a literal union here so future product additions
 * to the enum don't force a churn-cascade through the e2e suite).
 */
export interface IScale {
  readonly id: string;
  readonly name: string;
  readonly scaleType: number;
  readonly screenLength: number;
  readonly screenUnitType?: string;
  readonly screenUoM?: IUnitOfMeasure;
  readonly drawingLength: number;
  readonly drawingUnitType?: string;
  readonly drawingUoM?: IUnitOfMeasure;
  readonly category?: string;
  readonly drawingId?: string;
  readonly [key: string]: unknown;
}

/**
 * Request body for `POST /drawings/scales`. The product code dispatches
 * `ScalesService.createScale` with `scale.payload` — the wire body is
 * the same shape as {@link IScale} minus the server-allocated `id`.
 */
export interface ICreateScaleRequest {
  readonly name: string;
  readonly scaleType: number;
  readonly screenLength: number;
  readonly screenUnitType?: string;
  readonly screenUoM?: IUnitOfMeasure;
  readonly drawingLength: number;
  readonly drawingUnitType?: string;
  readonly drawingUoM?: IUnitOfMeasure;
  readonly category?: string;
}

/**
 * Mirrors the product-side `StatusType` enum
 * (`libs/shared/estimating/drawings/model/src/lib/models/status-type.ts`).
 *
 * Used by the seed spec to poll
 * `GET /drawings/drawing/list/{estimateId}` until the freshly-uploaded
 * drawing reaches `Complete` (`2`). `NewVersion` (`3`) is the post-edit
 * state and is not exercised by HON-38503's seed.
 */
export const DRAWING_STATUS_NONE = 0;
export const DRAWING_STATUS_IN_PROGRESS = 1;
export const DRAWING_STATUS_COMPLETE = 2;
export const DRAWING_STATUS_NEW_VERSION = 3;

/**
 * Mirrors the product-side `Drawing` interface
 * (`libs/shared/estimating/drawings/model/src/lib/models/drawing-model.ts:5-56`).
 *
 * Trimmed to the fields the e2e fixtures and POMs actually read:
 *   - `id`, `name`, `estimateId` — fundamental identity.
 *   - `scaleId`, `scale` — required by the smoke test's
 *     `DrawingsViewPage.expectScaleApplied` guard.
 *   - `status`, `isConverting` — the convert-poll loop's read targets.
 *   - `pdfPath`, `pngPath`, `imagePath`, `thumbnailPath` — diagnostic
 *     output when a smoke test fails (so the log carries the asset
 *     URL the canvas tried to render).
 *
 * The open-ended index signature absorbs every other property
 * (`rotation`, `pageNumber`, `transformMatrix`, `legend`, etc.) without
 * forcing the suite to track product-side schema additions.
 */
export interface IDrawing {
  readonly id: string;
  readonly name: string;
  readonly estimateId: string;
  readonly scaleId?: string;
  readonly scale?: IScale;
  readonly status?: number;
  readonly isConverting?: boolean;
  readonly originalFileName?: string;
  readonly imagePath?: string;
  readonly pngPath?: string;
  readonly pdfPath?: string;
  readonly thumbnailPath?: string;
  readonly drawingStatus?: string;
  readonly pageNumber?: number;
  readonly [key: string]: unknown;
}

/**
 * Request body for the new-uploads endpoint that allocates a presigned
 * URL + drawing id BEFORE the blob is uploaded. Mirrors
 * `TrimbleConversionService.getNewUploads` in
 * `libs/shared/estimating/drawings/data-access/src/lib/services/trimble-conversion.service.ts:38-42`.
 */
export interface INewUploadEntry {
  readonly uploadUrl: string;
  readonly drawingId: string;
}

/**
 * Mirrors the product-side `DocumentToConvert` interface
 * (`libs/shared/estimating/drawings/model/src/lib/models/document-to-convert.ts:7-16`).
 *
 * Sent as the body of `PUT /drawings/document` immediately after the
 * presigned blob upload. The `documentId` is the `drawingId` allocated
 * by the new-uploads endpoint; `scaleId` is `NOT_SET_SCALE_ID` ("Not
 * Set") until the calibration step.
 */
export interface IDocumentToConvert {
  readonly documentId: string;
  readonly estimateId: string;
  readonly scaleId: string;
  readonly connectFileId: string;
  /**
   * `0` = No, `1` = YesImperial, `2` = YesMetric. The HON-38503 seed
   * uses `0` to keep conversion output deterministic (auto-detection
   * has been observed to flake on minimal placeholder PDFs).
   */
  readonly runScaleDetectionOption: number;
  readonly runTitleBlockExtraction: boolean;
  readonly autoRenamePrefix?: string;
  readonly autoRenameSuffix?: string;
}

/**
 * Request body for `POST /conversion/convert/begin`. Mirrors
 * `TrimbleConversionService.begin` body in
 * `libs/shared/estimating/drawings/data-access/src/lib/services/trimble-conversion.service.ts:44-65`.
 *
 * `outputFormat` is the semicolon-separated set the platform supports;
 * `"svg;png"` is what the front-end sends today and what
 * `PNG_CONVERSION_DPI` (150) applies to.
 */
export interface IBeginConversionRequest {
  readonly drawingId: string;
  readonly jobId: string;
  readonly incomingFormat: string;
  readonly fileName: string;
  readonly outputFormat: string;
  readonly dpi: number;
  readonly userId: string;
  readonly supportsPageReviews: boolean;
}

/**
 * `duplicateOptions` block of {@link ICopyEstimateRequest}. Mirrors the
 * product-side `DuplicateOptions` interface (used at
 * `libs/hcui/estimates/data-access/src/lib/services/estimate-data.service.spec.ts:115-120`).
 *
 * The HON-38503 fixture sets `copyDrawings: true` (the load-bearing
 * field for this entire ticket) and `copyEstimateLineItems: false` so
 * each test starts from a clean audit-trail.
 */
export interface IDuplicateOptions {
  readonly copyCloseout: boolean;
  readonly copyDrawings: boolean;
  readonly copyEstimateLineItems: boolean;
  readonly copyEstimateWbs: boolean;
}

/**
 * Request body for `POST /estimatedata/estimateorchestrator/copy`.
 *
 * Mirrors the production payload at
 * `libs/hcui/estimates/data-access/src/lib/services/estimate-data.service.ts:29-50`
 * — the same envelope the HCUI app sends when a user clicks "Copy
 * Estimate (with Takeoff)" in the All Estimates grid.
 *
 * `workBreakdownTreeList` and `physicalDrawings` are read verbatim from
 * the template estimate's GET response by the fixture and forwarded
 * here without modification; they're typed `unknown` because the e2e
 * suite never inspects their content (the orchestrator does).
 */
export interface ICopyEstimateRequest {
  readonly transactionId: string;
  readonly isNewProject: boolean;
  readonly correlationId: string;
  readonly templateEstimateId: string;
  readonly newEstimate: {
    readonly name: string;
    readonly region?: unknown;
    readonly industry?: unknown;
    readonly estimatorName?: string;
  };
  readonly workBreakdownTreeList?: unknown;
  readonly physicalDrawings?: unknown;
  readonly customerForestId?: string;
  readonly options: {
    readonly withTakeoffs: boolean;
    readonly duplicateOptions: IDuplicateOptions;
    readonly bidBreakdownsFeatureFlag: boolean;
  };
}

/**
 * Mirrors the environment JSON (DevEnv.json, StgEnv.json, etc.)
 */
export interface IEnvironmentConfiguration {
  /**
   * Environment label — used as the Azure App Config label filter.
   * Values: "local" | "dev" | "stg" | "prod"
   */
  environment: string;
  baseUrl: string;
  region?: string | null;
  productName?: string;
  componentName?: string;
  linuxLogFolder?: string | null;
  mongoDbSettings?: IMongoDbSettings;
  mepAuthorizationSettings?: IMepAuthorizationSettings;
  /**
   * When true, the login URL is suffixed with `?automation=true` to bypass the
   * interactive SSO redirect. Enable on any environment where the bypass endpoint
   * is provisioned. The correct value is set per environment in the respective
   * JSON file (DevEnv.json, StgEnv.json, LocalEnv.json).
   */
  automationLogin?: boolean;
  /**
   * Base URL for the Connect Projects API (e.g. "https://app.stage.connect.trimble.com").
   * Falls back to `baseUrl` when omitted.
   *
   * Dev and local environments share the staging Connect API because no
   * separate dev/local endpoint exists.
   *
   * ⚠ Do NOT set this to a production hostname. The `projectsApi` fixture
   * rejects any URL whose hostname contains "prod" to prevent accidental
   * data mutation against production.
   */
  projectsApiBaseUrl?: string;
  /**
   * Base URL for the Estimates / MEP Platform Services API
   * (e.g. "https://dev-services.trimbleplatform.ninja"). This host serves
   * `/estimatedata`, `/estimatelineitem`, and `/takeofforchestrators` in
   * one origin — the test framework composes the per-service paths on
   * top of this base URL.
   *
   * Falls back to `projectsApiBaseUrl` then `baseUrl` when omitted.
   *
   * ⚠ Do NOT set this to a production hostname. The `estimatesApi` fixture
   * applies the same allowlist guard as `projectsApi` to prevent accidental
   * data mutation against production.
   */
  estimatesApiBaseUrl?: string;
  /**
   * Base URL for the Trimble Connect Organisation API that hosts the
   * customer's per-estimate LayersTree forest, e.g.
   * "https://org-api.us-east-1.stage.connect.trimble.com".
   *
   * Used by the `layersApi` fixture to recreate the LayersTree document
   * that the HCUI "Create Estimate" wizard provisions after the
   * orchestrator returns — without this, the takeoff route resolver
   * cannot read `LayersTree_<estimateId>` and silently cancels
   * navigation for orchestrator-API-seeded estimates.
   *
   * The Connect Org API is region-aware; pick the host whose region
   * matches the test user's customer (`us-east-1` for the dev US
   * tenant we currently run against). Falls back to the US-East stage
   * host when omitted because that is the only region we have verified
   * end-to-end against the e2e suite to date.
   *
   * ⚠ Do NOT set this to a production hostname. The `layersApi` fixture
   * applies the same allowlist guard as `projectsApi` / `estimatesApi`.
   */
  layersApiBaseUrl?: string;
  /**
   * Estimate id of the "graphical takeoff template" — the one-time
   * pre-seeded estimate that carries a converted drawing + calibrated
   * scale and is cloned per-worker by the `sharedDrawingTakeoffEstimate`
   * fixture (see HON-38503 and `EstMep-GraphicalTakeoffFoundation.md`).
   *
   * Populated by running `Drawing.seed.spec.ts` once per environment and
   * copying the logged ids into the active env JSON. The fixture throws
   * a remediation pointer if this is missing.
   *
   * ⚠ Do NOT set this to a production estimate id. The fixture's
   * `assertNonProdHost` guard catches a prod URL, but it cannot tell
   * you've pointed at a real customer's estimate on a non-prod host —
   * always verify the id was emitted by the seed spec for this exact
   * env.
   */
  drawingTemplateEstimateId?: string;
  /**
   * Project id that owns {@link drawingTemplateEstimateId}. Pre-seeded
   * by `Drawing.seed.spec.ts` alongside the estimate id. The copy
   * orchestrator's `customerForestId` is derived from this project's
   * Connect license at runtime.
   */
  drawingTemplateProjectId?: string;
  users: {
    userList: ILogin[];
  };
}

/**
 * Mirrors: app-execution-env.json
 */
export interface IAppExecutionEnv {
  /** File name of the target environment JSON, e.g. "DevEnv.json" */
  executionEnvironment: string;
  /**
   * When true, credentials are resolved from Azure App Configuration
   * using the connection string set by the Merlin Configurator.
   */
  useAzureAppConfig?: boolean;
  /**
   * Optional override for the Azure App Config label.
   * Defaults to the environment JSON's own "Environment" field (e.g. "dev").
   */
  azureAppConfigEnvironment?: string;
  /**
   * Domain names the Estimating-style two-phase lookup should consult, e.g. ["Estimating"].
   * Each domain's connection string is read from the platform App Config under
   * "Domains:<domain>:AppConfigSettings:ConnectionString", then used to connect to
   * the domain-specific App Config store where credentials actually live.
   */
  azureAppConfigDomains?: string[];
  /**
   * Namespaces to look up keys under. Used as the prefix of credential keys, e.g.
   * "EstimationMEP" + "E2E:TestUserUserName" → key "EstimationMEP:E2E:TestUserUserName".
   * Mirrors the C# UsePlatformAzureAppConfiguration AddNamespaces() option.
   */
  azureAppConfigNamespaces?: string[];
}
