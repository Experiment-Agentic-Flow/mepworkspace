/**
 * Workshop status lifecycle
 */
export type WorkshopStatus = 'active' | 'inactive';

/**
 * Workshop - A top-level fabrication area/team that contains work areas.
 *
 * Hierarchy: Workshop → WorkArea (2-level, extensible to 3+ later)
 */
export interface Workshop {
  /** Unique identifier */
  id: string;

  /** URL-friendly slug identifier (used in assignments and routing) */
  slug: string;

  /** Display name */
  name: string;

  /** Short code for compact display (e.g., table columns, badges) */
  code: string;

  /** Optional description of workshop capabilities */
  description?: string;

  /** Operational status */
  status: WorkshopStatus;

  /** Optional brand/accent color for UI differentiation */
  color?: string;

  /** Sort order for display */
  sortOrder: number;

  /** Child work areas belonging to this workshop */
  workAreas: WorkArea[];
}

/**
 * WorkArea - A specialized fabrication discipline/material type.
 * Strictly nested under exactly one Workshop.
 */
export interface WorkArea {
  /** Unique identifier */
  id: string;

  /** Parent workshop ID */
  workshopId: string;

  /** URL-friendly slug identifier (used in work package assignments) */
  slug: string;

  /** Display name */
  name: string;

  /** Short code for compact display */
  code: string;

  /** Optional description of the work area */
  description?: string;

  /** Accent color for board column headers and badges */
  color: string;

  /** Sort order within the parent workshop */
  sortOrder: number;

  /** Assigned workflow for this work area */
  workflowId?: string;

  /** Per-work-area routing rules (take priority over global rules) */
  routingRules: RoutingRule[];
}

/**
 * Routing rule condition type — what property to match against.
 */
export type RoutingConditionType = 'material' | 'tag';

/**
 * A single auto-assign routing rule.
 * When a work package matches the condition, it is assigned to the target work area.
 */
export interface RoutingRule {
  id: string;
  conditionType: RoutingConditionType;
  /** The value to match (e.g., material name "Copper" or tag substring "hanger") */
  conditionValue: string;
  /** Slug of the target work area */
  targetWorkAreaSlug: string;
  /** Whether the rule is active */
  enabled: boolean;
  sortOrder: number;
}

/**
 * Default workshops with nested work areas.
 * Used as seed/factory data when no user configuration exists.
 */
export const DEFAULT_WORKSHOPS: Workshop[] = [
  {
    id: 'ws-pipe-shop',
    slug: 'pipe-shop',
    name: 'Pipe Shop',
    code: 'PS',
    status: 'active',
    color: '#0063a3',
    sortOrder: 1,
    workAreas: [
      {
        id: 'wa-copper',
        workshopId: 'ws-pipe-shop',
        slug: 'copper',
        name: 'Copper Area',
        code: 'CU',
        color: '#ea580c',
        sortOrder: 1,
        workflowId: 'wf-copper',
        routingRules: [
          {
            id: 'wa-rule-copper-1',
            conditionType: 'material',
            conditionValue: 'Copper',
            targetWorkAreaSlug: 'copper',
            enabled: true,
            sortOrder: 1,
          },
        ],
      },
      {
        id: 'wa-carbon-steel',
        workshopId: 'ws-pipe-shop',
        slug: 'carbon-steel',
        name: 'Carbon Steel Area',
        code: 'CS',
        color: '#475569',
        sortOrder: 2,
        workflowId: 'wf-carbon-steel',
        routingRules: [
          {
            id: 'wa-rule-cs-1',
            conditionType: 'material',
            conditionValue: 'Carbon',
            targetWorkAreaSlug: 'carbon-steel',
            enabled: true,
            sortOrder: 1,
          },
          {
            id: 'wa-rule-cs-2',
            conditionType: 'material',
            conditionValue: 'Stainless',
            targetWorkAreaSlug: 'carbon-steel',
            enabled: true,
            sortOrder: 2,
          },
        ],
      },
      {
        id: 'wa-pvc',
        workshopId: 'ws-pipe-shop',
        slug: 'pvc',
        name: 'PVC Area',
        code: 'PVC',
        color: '#16a34a',
        sortOrder: 3,
        workflowId: 'wf-pvc',
        routingRules: [
          {
            id: 'wa-rule-pvc-1',
            conditionType: 'material',
            conditionValue: 'PVC',
            targetWorkAreaSlug: 'pvc',
            enabled: true,
            sortOrder: 1,
          },
        ],
      },
      {
        id: 'wa-hangers',
        workshopId: 'ws-pipe-shop',
        slug: 'hangers',
        name: 'Hangers Area',
        code: 'HNG',
        color: '#7c3aed',
        sortOrder: 4,
        workflowId: 'wf-hangers',
        routingRules: [
          {
            id: 'wa-rule-hng-1',
            conditionType: 'tag',
            conditionValue: 'hanger',
            targetWorkAreaSlug: 'hangers',
            enabled: true,
            sortOrder: 1,
          },
        ],
      },
    ],
  },
  {
    id: 'ws-sheet-shop',
    slug: 'sheet-shop',
    name: 'Sheet Shop',
    code: 'SS',
    status: 'active',
    color: '#14b8a6',
    sortOrder: 2,
    workAreas: [
      {
        id: 'wa-duct',
        workshopId: 'ws-sheet-shop',
        slug: 'duct',
        name: 'Duct Area',
        code: 'DCT',
        color: '#0284c7',
        sortOrder: 1,
        workflowId: 'wf-duct',
        routingRules: [
          {
            id: 'wa-rule-duct-1',
            conditionType: 'tag',
            conditionValue: 'duct',
            targetWorkAreaSlug: 'duct',
            enabled: true,
            sortOrder: 1,
          },
        ],
      },
    ],
  },
];

/**
 * Flat list of all default work areas (derived from nested workshops).
 * Useful for backward-compatible consumers that expect a flat array.
 */
export const DEFAULT_WORK_AREAS: WorkArea[] = DEFAULT_WORKSHOPS.flatMap((ws) => ws.workAreas);

/**
 * Get workshop by slug from the default set
 */
export function getWorkshopBySlug(slug: string): Workshop | undefined {
  return DEFAULT_WORKSHOPS.find((w) => w.slug === slug);
}

/**
 * Get workshop by ID from the default set
 */
export function getWorkshopById(id: string): Workshop | undefined {
  return DEFAULT_WORKSHOPS.find((w) => w.id === id);
}

/**
 * Get workshop display name by slug
 */
export function getWorkshopName(slug: string): string {
  return getWorkshopBySlug(slug)?.name ?? slug;
}

/**
 * Get work area by slug from the default set
 */
export function getWorkAreaBySlug(slug: string): WorkArea | undefined {
  return DEFAULT_WORK_AREAS.find((wa) => wa.slug === slug);
}

/**
 * Get work area by ID from the default set
 */
export function getWorkAreaById(id: string): WorkArea | undefined {
  return DEFAULT_WORK_AREAS.find((wa) => wa.id === id);
}

/**
 * Get work area display name by slug
 */
export function getWorkAreaName(slug: string): string {
  return getWorkAreaBySlug(slug)?.name ?? slug;
}

/**
 * Find the parent workshop for a given work area slug
 */
export function getWorkshopForWorkArea(workAreaSlug: string): Workshop | undefined {
  return DEFAULT_WORKSHOPS.find((ws) => ws.workAreas.some((wa) => wa.slug === workAreaSlug));
}

/**
 * Default routing rules that replicate the original hardcoded auto-assign logic.
 */
export const DEFAULT_ROUTING_RULES: RoutingRule[] = [
  {
    id: 'rule-1',
    conditionType: 'tag',
    conditionValue: 'hanger',
    targetWorkAreaSlug: 'hangers',
    enabled: true,
    sortOrder: 1,
  },
  {
    id: 'rule-2',
    conditionType: 'tag',
    conditionValue: 'support',
    targetWorkAreaSlug: 'hangers',
    enabled: true,
    sortOrder: 2,
  },
  {
    id: 'rule-3',
    conditionType: 'material',
    conditionValue: 'Copper',
    targetWorkAreaSlug: 'copper',
    enabled: true,
    sortOrder: 3,
  },
  {
    id: 'rule-4',
    conditionType: 'material',
    conditionValue: 'PVC',
    targetWorkAreaSlug: 'pvc',
    enabled: true,
    sortOrder: 4,
  },
  {
    id: 'rule-5',
    conditionType: 'material',
    conditionValue: 'Carbon',
    targetWorkAreaSlug: 'carbon-steel',
    enabled: true,
    sortOrder: 5,
  },
  {
    id: 'rule-6',
    conditionType: 'material',
    conditionValue: 'Stainless',
    targetWorkAreaSlug: 'carbon-steel',
    enabled: true,
    sortOrder: 6,
  },
  {
    id: 'rule-7',
    conditionType: 'tag',
    conditionValue: 'threaded',
    targetWorkAreaSlug: 'carbon-steel',
    enabled: true,
    sortOrder: 7,
  },
  {
    id: 'rule-8',
    conditionType: 'tag',
    conditionValue: 'welded',
    targetWorkAreaSlug: 'carbon-steel',
    enabled: true,
    sortOrder: 8,
  },
  {
    id: 'rule-9',
    conditionType: 'tag',
    conditionValue: 'duct',
    targetWorkAreaSlug: 'duct',
    enabled: true,
    sortOrder: 9,
  },
  {
    id: 'rule-10',
    conditionType: 'tag',
    conditionValue: 'hvac',
    targetWorkAreaSlug: 'duct',
    enabled: true,
    sortOrder: 10,
  },
  {
    id: 'rule-11',
    conditionType: 'tag',
    conditionValue: 'sheet',
    targetWorkAreaSlug: 'duct',
    enabled: true,
    sortOrder: 11,
  },
  {
    id: 'rule-12',
    conditionType: 'material',
    conditionValue: 'Aluminum',
    targetWorkAreaSlug: 'duct',
    enabled: true,
    sortOrder: 12,
  },
];
