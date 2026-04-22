import { MOCK_PROJECTS as SHARED_PROJECTS, projectNameToSlug } from '@hcworkspace/fabui-design/shared/data-access';
import { Project } from '../models/project.model';
import { WorkPackage, Material, WorkPackageStatus } from '../models/work-package.model';

/**
 * IDs of projects that have work packages assigned to them
 * These correspond to PROJ-007 to PROJ-012 in the shared mock database
 */
const WORK_PACKAGE_PROJECT_IDS = [
  'PROJ-001',
  'PROJ-006',
  'PROJ-007',
  'PROJ-008',
  'PROJ-009',
  'PROJ-010',
  'PROJ-011',
  'PROJ-012',
];

/**
 * Mock Projects for Work Packages - sourced from shared mock database
 * Maps the full Project model to the lightweight work packages Project interface
 */
export const MOCK_PROJECTS: Project[] = SHARED_PROJECTS.filter((p) => WORK_PACKAGE_PROJECT_IDS.includes(p.id)).map(
  (p) => ({
    id: p.id,
    slug: p.slug || projectNameToSlug(p.name),
    name: p.name,
    color: p.color || '#6b7280',
    description: p.description,
    trimbleConnectProjectId: p.trimbleConnectProjectId,
    trimbleConnectProjectName: p.trimbleConnectProjectName,
    status: p.status,
    projectType: p.projectType,
    generalContractor: p.generalContractor,
    projectManager: p.projectManager,
    foreman: p.foreman,
    superintendent: p.superintendent,
  })
);

/**
 * Helper to create a date relative to today
 */
function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date;
}

/**
 * Helper to create a past date
 */
function daysAgo(days: number): Date {
  return daysFromNow(-days);
}

// Status options with weights for realistic distribution
const STATUS_OPTIONS: { status: WorkPackageStatus; weight: number }[] = [
  { status: 'Draft', weight: 15 },
  { status: 'Ready', weight: 25 },
  { status: 'In Progress', weight: 30 },
  { status: 'At Risk', weight: 10 },
  { status: 'Complete', weight: 15 },
  { status: 'Hold', weight: 5 },
];

// Package name suffixes
const NAME_SUFFIXES = [
  'Assembly',
  'Package',
  'System',
  'Network',
  'Installation',
  'Configuration',
  'Module',
  'Unit',
  'Section',
  'Component',
  'Bundle',
  'Kit',
];

// Location descriptors
const LOCATIONS = [
  'Level 1',
  'Level 2',
  'Level 3',
  'Level 4',
  'Level 5',
  'Floor 1-3',
  'Floor 4-6',
  'Floor 7-10',
  'Floor 11-15',
  'East Wing',
  'West Wing',
  'North Section',
  'South Section',
  'Basement',
  'Rooftop',
  'Mechanical Room',
  'Main Corridor',
  'Platform Area',
  'Concourse',
  'Lobby',
  'Common Areas',
];

// General categorization tags (not workshop-related)
const GENERAL_TAGS = [
  'Urgent',
  'HVAC',
  'Critical Path',
  'Plumbing',
  'Commercial',
  'Structural',
  'Heavy Duty',
  'Municipal',
  'Fire Protection',
  'Residential',
  'MEP',
  'Electrical',
];

/**
 * Workshop configurations - maps workshop tags to appropriate materials and name prefixes
 * This ensures realistic data: copper workshop gets copper materials, etc.
 */
interface WorkshopConfig {
  tag: string; // The workshop tag (e.g., 'Threaded', 'Welded')
  slug: string; // Column slug for assignment
  workAreaSlug: string; // Work area slug (e.g., 'copper', 'carbon-steel', 'pvc')
  materials: Material[]; // Materials typically used in this workshop
  namePrefixes: string[]; // Realistic name prefixes for this type of work
}

const WORKSHOP_CONFIGS: WorkshopConfig[] = [
  {
    tag: 'Carbon Steel',
    slug: 'pipe-shop',
    workAreaSlug: 'carbon-steel',
    materials: ['Carbon', 'Stainless', 'Malleable', 'Alloy'],
    namePrefixes: [
      'Threaded Pipe',
      'Welded Pipe',
      'Gas Piping',
      'Black Iron',
      'Galvanized',
      'Steam Piping',
      'Process Piping',
      'High Pressure',
      'Industrial',
    ],
  },
  {
    tag: 'Soldered',
    slug: 'pipe-shop',
    workAreaSlug: 'copper',
    materials: ['Copper'],
    namePrefixes: ['Copper Piping', 'Domestic Water', 'Medical Gas', 'Refrigerant', 'Hydronic'],
  },
  {
    tag: 'Pro Press',
    slug: 'pipe-shop',
    workAreaSlug: 'copper',
    materials: ['Copper', 'Stainless'],
    namePrefixes: ['Pro Press', 'Press Fit', 'Quick Connect', 'Mechanical Joint'],
  },
  {
    tag: 'Solvent Weld',
    slug: 'pipe-shop',
    workAreaSlug: 'pvc',
    materials: ['PVC'],
    namePrefixes: ['PVC Drain', 'Waste Line', 'Vent Piping', 'Drainage', 'Storm Drain'],
  },
  {
    tag: 'Ductwork',
    slug: 'sheet-shop',
    workAreaSlug: 'duct',
    materials: ['Aluminum'],
    namePrefixes: ['Duct Section', 'HVAC Duct', 'Sheet Metal', 'Plenum', 'Transition Piece'],
  },
  {
    tag: 'Hangers',
    slug: 'pipe-shop',
    workAreaSlug: 'hangers',
    materials: ['Carbon', 'Stainless', 'Aluminum'],
    namePrefixes: ['Pipe Support', 'Hanger', 'Trapeze', 'Clevis', 'Strut Support'],
  },
];

/**
 * Weighted random selection
 */
function weightedRandom<T>(options: { value: T; weight: number }[]): T {
  const totalWeight = options.reduce((sum, opt) => sum + opt.weight, 0);
  let random = Math.random() * totalWeight;
  for (const option of options) {
    random -= option.weight;
    if (random <= 0) return option.value;
  }
  return options[0].value;
}

/**
 * Random selection from array
 */
function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Random subset from array
 */
function randomSubset<T>(arr: T[], min: number, max: number): T[] {
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Generate a single work package with realistic workshop/material combinations
 */
function generateWorkPackage(index: number): WorkPackage {
  const id = 1021 + index;
  const projectId = WORK_PACKAGE_PROJECT_IDS[Math.floor(Math.random() * WORK_PACKAGE_PROJECT_IDS.length)];
  const status = weightedRandom(STATUS_OPTIONS.map((s) => ({ value: s.status, weight: s.weight })));

  // Pick a primary workshop configuration - this determines the workshop tag and appropriate materials
  const primaryConfig = randomFrom(WORKSHOP_CONFIGS);

  // 20% chance of secondary workshop tag (e.g., Threaded + Support)
  const hasSecondary = Math.random() > 0.8;
  const secondaryConfig = hasSecondary
    ? randomFrom(WORKSHOP_CONFIGS.filter((c) => c.slug !== primaryConfig.slug))
    : null;

  // Generate materials from the workshop's appropriate material list
  const availableMaterials = [...primaryConfig.materials];
  if (secondaryConfig) {
    secondaryConfig.materials.forEach((m) => {
      if (!availableMaterials.includes(m)) availableMaterials.push(m);
    });
  }
  const materials = randomSubset(availableMaterials, 1, Math.min(3, availableMaterials.length)) as Material[];

  // Generate workshop tags (indicates which workshop WP should go to)
  const workshopTags = [primaryConfig.tag];
  if (secondaryConfig) workshopTags.push(secondaryConfig.tag);

  // Derive work area slugs from workshop configs (de-duplicated).
  // ~25% of packages start without work area assignments to simulate
  // freshly released packages awaiting triage in the Prioritize view.
  const skipWorkAreaAssignment = Math.random() < 0.25;
  let workAreaSlugs: string[];
  if (skipWorkAreaAssignment) {
    workAreaSlugs = [];
  } else {
    const workAreaSlugsSet = new Set<string>([primaryConfig.workAreaSlug]);
    if (secondaryConfig) workAreaSlugsSet.add(secondaryConfig.workAreaSlug);
    workAreaSlugs = Array.from(workAreaSlugsSet);
  }

  // Add 1-3 general categorization tags
  const generalTags = randomSubset(GENERAL_TAGS, 1, 3);
  const tags = [...workshopTags, ...generalTags];

  // Generate realistic progress based on status
  let progress = 0;
  let completedItems = 0;
  const totalItems = Math.floor(Math.random() * 45) + 5; // 5-50 items

  switch (status) {
    case 'Draft':
      progress = 0;
      completedItems = 0;
      break;
    case 'Ready':
      progress = 0;
      completedItems = 0;
      break;
    case 'In Progress':
      progress = Math.floor(Math.random() * 80) + 10; // 10-90%
      completedItems = Math.floor((progress / 100) * totalItems);
      break;
    case 'At Risk':
      progress = Math.floor(Math.random() * 60) + 10; // 10-70%
      completedItems = Math.floor((progress / 100) * totalItems);
      break;
    case 'Complete':
      progress = 100;
      completedItems = totalItems;
      break;
    case 'Hold':
      progress = Math.floor(Math.random() * 50); // 0-50%
      completedItems = Math.floor((progress / 100) * totalItems);
      break;
  }

  // Generate due date based on status
  // Only a handful of non-complete items are intentionally overdue (index-based for determinism)
  const isIntentionallyOverdue =
    status !== 'Complete' && status !== 'Draft' && (index % 80 === 11 || index % 80 === 53);
  let dueDays: number;
  if (isIntentionallyOverdue) {
    dueDays = -Math.floor(Math.random() * 5) - 1; // 1-5 days overdue
  } else {
    switch (status) {
      case 'Complete':
        dueDays = -Math.floor(Math.random() * 10); // Recently completed
        break;
      case 'At Risk':
        dueDays = Math.floor(Math.random() * 7) + 2; // 2-8 days out
        break;
      case 'In Progress':
        dueDays = Math.floor(Math.random() * 25) + 5; // 5-29 days out
        break;
      default:
        dueDays = Math.floor(Math.random() * 40) + 10; // 10-49 days out
    }
  }

  // Workshop assignments - determines if WP is actually placed in a column
  // Draft/Ready packages have higher chance of being unassigned (not yet prioritized)
  const workshopAssignments = [];
  const shouldBeAssigned =
    status === 'In Progress' || status === 'Complete' || status === 'At Risk' || Math.random() > 0.4; // 60% of Draft/Ready are assigned

  if (shouldBeAssigned) {
    workshopAssignments.push({
      workshopSlug: primaryConfig.slug,
      assignedAt: daysAgo(Math.floor(Math.random() * 20)),
      isPrimary: true,
    });
    // 20% chance of being assigned to secondary workshop too
    if (secondaryConfig && Math.random() > 0.8) {
      workshopAssignments.push({
        workshopSlug: secondaryConfig.slug,
        assignedAt: daysAgo(Math.floor(Math.random() * 15)),
        isPrimary: false,
      });
    }
  }

  // Generate name using workshop-appropriate prefix
  const namePrefix = randomFrom(primaryConfig.namePrefixes);
  const nameSuffix = randomFrom(NAME_SUFFIXES);
  const location = randomFrom(LOCATIONS);
  const name = `${namePrefix} ${nameSuffix} - ${location}`;

  // Determine if released to shop — In Progress and At Risk are always released,
  // Complete stays released, Ready has a small (~30%) chance of being released.
  const isReleasedToShop =
    status === 'In Progress' ||
    status === 'Complete' ||
    status === 'At Risk' ||
    (status === 'Ready' && Math.random() > 0.7);
  const releasedAt = isReleasedToShop ? daysAgo(Math.floor(Math.random() * 15)) : undefined;

  const dueDate = daysFromNow(dueDays);
  const vdcDueDate = daysFromNow(dueDays - 14);
  const fabricationStartDate = daysFromNow(dueDays + 7);
  const assemblyCount = status === 'Draft' ? 0 : Math.floor(Math.random() * 26);

  return {
    id: `WP-${id}`,
    name,
    description: `${namePrefix} work package for ${location.toLowerCase()}`,
    priority: index + 1,
    packageId: `WP-${id}`,
    projectId,
    status,
    workshopAssignments,
    needByDate: dueDate,
    dueDate,
    vdcDueDate,
    fabricationStartDate,
    assemblyCount,
    progress,
    completedItems,
    totalItems,
    tags,
    workAreaSlugs,
    materials,
    createdAt: daysAgo(Math.floor(Math.random() * 60) + 5),
    updatedAt: daysAgo(Math.floor(Math.random() * 10)),
    notes:
      status === 'At Risk' || status === 'Hold'
        ? `Note: ${status === 'At Risk' ? 'Behind schedule' : 'Waiting for approval'}`
        : undefined,
    isReleasedToShop,
    releasedAt,
    releasedBy: isReleasedToShop ? 'Manager' : undefined,
    isSplit: false,
    splitFromId: undefined,
    groupCount: 0,
    groups: [],
  };
}

/**
 * Generate mock work packages + a few split examples.
 * Kept at 60 so per-work-area released counts land in the 2-10 range.
 */
function generateMockWorkPackages(): WorkPackage[] {
  const packages: WorkPackage[] = [];
  for (let i = 0; i < 60; i++) {
    packages.push(generateWorkPackage(i));
  }

  // Split work package examples — siblings share the same packageId & name
  // but have unique internal ids. Each sibling targets a different work area.
  const splitExamples: WorkPackage[] = [
    {
      id: 'WP-1089-S1',
      name: 'Welded Pipe Assembly - Level 3 Mechanical Room',
      description: 'Welded pipe work package for level 3 mechanical room',
      priority: 61,
      packageId: 'WP-1089',
      projectId: 'PROJ-007',
      status: 'Ready',
      workshopAssignments: [{ workshopSlug: 'pipe-shop', assignedAt: daysAgo(2), isPrimary: true }],
      needByDate: daysFromNow(14),
      dueDate: daysFromNow(14),
      vdcDueDate: daysFromNow(0),
      fabricationStartDate: daysFromNow(21),
      assemblyCount: 8,
      progress: 0,
      completedItems: 0,
      totalItems: 25,
      tags: ['Welded', 'Critical Path'],
      workAreaSlugs: ['carbon-steel'],
      materials: ['Carbon', 'Stainless'],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
      isReleasedToShop: true,
      releasedAt: daysAgo(2),
      releasedBy: 'Manager',
      isSplit: true,
      splitFromId: 'WP-1089',
      groupCount: 1,
      groups: [
        {
          id: 'wpg-demo-bathroom',
          workPackageId: 'WP-1089-S1',
          name: 'Bathroom Group-001',
          assemblyCount: 2,
          loosePartCount: 1,
          createdAt: daysAgo(4),
          updatedAt: daysAgo(1),
        },
      ],
    },
    {
      id: 'WP-1089-S2',
      name: 'Welded Pipe Assembly - Level 3 Mechanical Room',
      description: 'Welded pipe work package for level 3 mechanical room',
      priority: 62,
      packageId: 'WP-1089',
      projectId: 'PROJ-007',
      status: 'Ready',
      workshopAssignments: [{ workshopSlug: 'pipe-shop', assignedAt: daysAgo(2), isPrimary: true }],
      needByDate: daysFromNow(14),
      dueDate: daysFromNow(14),
      vdcDueDate: daysFromNow(0),
      fabricationStartDate: daysFromNow(21),
      assemblyCount: 5,
      progress: 0,
      completedItems: 0,
      totalItems: 20,
      tags: ['Welded', 'Critical Path'],
      workAreaSlugs: ['carbon-steel'],
      materials: ['Carbon', 'Stainless'],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
      isReleasedToShop: true,
      releasedAt: daysAgo(2),
      releasedBy: 'Manager',
      isSplit: true,
      splitFromId: 'WP-1089',
      groupCount: 0,
      groups: [],
    },
    {
      id: 'WP-1088-S1',
      name: 'Copper Piping System - Rooftop HVAC',
      description: 'Copper piping work package for rooftop HVAC connection',
      priority: 63,
      packageId: 'WP-1088',
      projectId: 'PROJ-008',
      status: 'Ready',
      workshopAssignments: [{ workshopSlug: 'pipe-shop', assignedAt: daysAgo(1), isPrimary: true }],
      needByDate: daysFromNow(21),
      dueDate: daysFromNow(21),
      vdcDueDate: daysFromNow(7),
      fabricationStartDate: daysFromNow(28),
      assemblyCount: 3,
      progress: 0,
      completedItems: 0,
      totalItems: 15,
      tags: ['Soldered', 'Pro Press'],
      workAreaSlugs: ['copper'],
      materials: ['Copper'],
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
      isReleasedToShop: true,
      releasedAt: daysAgo(1),
      releasedBy: 'Supervisor',
      isSplit: true,
      splitFromId: 'WP-1088',
      groupCount: 0,
      groups: [],
    },
    {
      id: 'WP-1088-S2',
      name: 'Copper Piping System - Rooftop HVAC',
      description: 'Copper piping work package for rooftop HVAC connection',
      priority: 64,
      packageId: 'WP-1088',
      projectId: 'PROJ-008',
      status: 'In Progress',
      workshopAssignments: [{ workshopSlug: 'pipe-shop', assignedAt: daysAgo(1), isPrimary: true }],
      needByDate: daysFromNow(21),
      dueDate: daysFromNow(21),
      vdcDueDate: daysFromNow(7),
      fabricationStartDate: daysFromNow(28),
      assemblyCount: 4,
      progress: 20,
      completedItems: 4,
      totalItems: 18,
      tags: ['Soldered', 'Pro Press'],
      workAreaSlugs: ['hangers'],
      materials: ['Copper'],
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
      isReleasedToShop: true,
      releasedAt: daysAgo(1),
      releasedBy: 'Supervisor',
      isSplit: true,
      splitFromId: 'WP-1088',
      groupCount: 0,
      groups: [],
    },
  ];

  return [...packages, ...splitExamples];
}

/**
 * Mock Work Packages - 60 items starting from WP-1021 + 4 split examples
 */
export const MOCK_WORK_PACKAGES: WorkPackage[] = generateMockWorkPackages();

/**
 * Get project by ID
 */
export function getProjectById(projectId: string): Project | undefined {
  return MOCK_PROJECTS.find((p) => p.id === projectId);
}

/**
 * Get project by slug
 */
export function getProjectBySlug(slug: string): Project | undefined {
  return MOCK_PROJECTS.find((p) => p.slug === slug);
}

/**
 * Get all unique tags from work packages
 */
export function getAllTags(): string[] {
  const tags = new Set<string>();
  MOCK_WORK_PACKAGES.forEach((wp) => wp.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags).sort();
}

/**
 * Distinct group names from mock work packages (for filter UI).
 */
export function getAllWorkPackageGroupNames(): string[] {
  const names = new Set<string>();
  MOCK_WORK_PACKAGES.forEach((wp) => wp.groups?.forEach((g) => names.add(g.name)));
  return Array.from(names).sort();
}

/**
 * Get all unique materials from work packages
 */
export function getAllMaterials(): Material[] {
  const materials = new Set<Material>();
  MOCK_WORK_PACKAGES.forEach((wp) => wp.materials.forEach((m) => materials.add(m)));
  return Array.from(materials).sort();
}
