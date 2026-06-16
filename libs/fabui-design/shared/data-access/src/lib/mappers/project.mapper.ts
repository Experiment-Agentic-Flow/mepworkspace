import type {
  CreateProjectRequest,
  Location,
  Project as FabuiProject,
  SearchProjectsRequest,
  TrimbleConnectInfo,
  UpdateProjectRequest,
} from '@hcworkspace/fabui/projects/models';
import { ProjectViewModel } from '@hcworkspace/fabui-design/projects/models';

/** Demo Corsa write fields not yet on canonical `CreateProjectRequest` */
type CorsaDemoProjectWriteRequest = CreateProjectRequest & {
  assignedShop?: string | null;
  materialType?: string;
  priority?: string;
  primaryMaterial?: string | null;
};

const DEFAULT_REGION = 'na';

/**
 * Corsa accepts the same status vocabulary as fabui:
 * `'in-progress' | 'on-hold' | 'completed' | 'pending'` (see `apps/fabui-design/docs/CORSA_DEMO_API_SPEC.md`).
 * We pass it through unchanged and only default when missing so that round-trips preserve the
 * distinction between `ProjectStatus.OnHold` (`'on-hold'`) and `ProjectStatus.Planning` (`'pending'`).
 */
function defaultStatusForCorsaWire(status: string | null | undefined): string {
  if (status == null || status === '') {
    return 'pending';
  }
  return status;
}

export function clampPageSize(pageSize: number): number {
  if (!Number.isFinite(pageSize)) {
    return 100;
  }
  const safe = Math.trunc(pageSize);
  if (safe <= 0) {
    return 100;
  }
  return Math.min(safe, 500);
}

function clampPage(page: number): number {
  if (!Number.isFinite(page)) {
    return 1;
  }
  return Math.max(1, Math.trunc(page));
}

/**
 * Search request matching {@link libs/fabui/projects/data-access/src/lib/+state/projects.effects.ts} `buildSearchRequest`.
 * `page` is **1-based** (same as `DataAccessService.getProjects`).
 * Request defaults are kept in parity with `fabui` to avoid contract drift.
 */
export function buildProjectListSearchRequest(page = 1, pageSize = 100): SearchProjectsRequest {
  const safePage = clampPage(page);
  const pageIndex = Math.max(0, safePage - 1);
  return {
    search: undefined,
    sort: [
      {
        field: 'name',
        order: 'asc',
      },
    ],
    pagination: {
      type: 'offset',
      pageIndex,
      pageSize: clampPageSize(pageSize),
    },
  };
}

function toIsoString(value: string | Date | null | undefined): string {
  if (value == null || value === '') {
    return new Date(0).toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? new Date(0).toISOString() : d.toISOString();
}

function buildLocationFromViewModel(vm: ProjectViewModel): Location | null {
  if (vm.jobsiteAddress) {
    return vm.jobsiteAddress;
  }
  const line1 = vm.addressLine1 ?? vm.shippingStreetAddress;
  if (!line1 && !vm.city && !vm.shippingCity) {
    return null;
  }
  return {
    addressLine1: line1 ?? null,
    addressLine2: vm.addressLine2 ?? null,
    city: vm.city ?? vm.shippingCity ?? null,
    stateProvince: vm.state ?? vm.shippingProvinceState ?? null,
    postalCode: vm.postalCode ?? vm.shippingPostalCode ?? null,
    country: vm.shippingCountry ?? null,
  };
}

function buildTrimbleForWrite(vm: ProjectViewModel): TrimbleConnectInfo | null | undefined {
  if (vm.trimbleConnect?.region) {
    return {
      projectId: vm.trimbleConnect.projectId ?? null,
      region: vm.trimbleConnect.region,
    };
  }
  const id = vm.trimbleConnect?.projectId;
  const region = vm.locationRegion ?? DEFAULT_REGION;
  if (id) {
    return { projectId: id, region };
  }
  return null;
}

function buildLocationLabel(p: FabuiProject): string | undefined {
  const j = p.jobsiteAddress;
  if (!j) {
    return p.name ?? undefined;
  }
  const parts = [j.city, j.stateProvince, j.country].filter(Boolean);
  if (parts.length) {
    return parts.join(', ');
  }
  return p.name ?? undefined;
}

/**
 * Map Corsa `Project` + optional extras into the fabui-design `ProjectViewModel` used by the sandbox UI.
 */
export function toProjectViewModel(api: FabuiProject, extras?: Partial<ProjectViewModel>): ProjectViewModel {
  const v: ProjectViewModel = {
    ...api,
    generalContractor: api.generalContractor?.name ?? undefined,
    completion: extras?.completion ?? 0,
    teamSize: extras?.teamSize ?? 0,
    budget: extras?.budget ?? 0,
    spent: extras?.spent ?? 0,
    location: extras?.location ?? buildLocationLabel(api) ?? api.name ?? '',
    locationRegion: extras?.locationRegion ?? api.trimbleConnect?.region ?? undefined,
    addressLine1: extras?.addressLine1 ?? api.jobsiteAddress?.addressLine1 ?? undefined,
    addressLine2: extras?.addressLine2 ?? api.jobsiteAddress?.addressLine2 ?? undefined,
    city: extras?.city ?? api.jobsiteAddress?.city ?? undefined,
    state: extras?.state ?? api.jobsiteAddress?.stateProvince ?? undefined,
    postalCode: extras?.postalCode ?? api.jobsiteAddress?.postalCode ?? undefined,
  };
  return v;
}

export function toCreateRequest(vm: ProjectViewModel): CorsaDemoProjectWriteRequest {
  const jobsiteAddress = buildLocationFromViewModel(vm);
  const trimbleConnect = buildTrimbleForWrite(vm);

  return {
    description: (vm.description ?? 'No description') as string,
    materialType: (vm.materialType ?? 'mixed') as string,
    name: (vm.name ?? '') as string,
    priority: (vm.priority ?? 'medium') as string,
    projectType: (vm.projectType ?? 'Mechanical') as string,
    startDate: toIsoString(vm.startDate as string | Date | undefined),
    status: defaultStatusForCorsaWire(vm.status as string) as string,
    assignedShop: vm.assignedShop ?? null,
    color: vm.color ?? null,
    company: vm.company ?? null,
    jobsiteAddress: jobsiteAddress ?? null,
    notes: vm.notes ?? null,
    number: vm.number ?? null,
    prefix: vm.prefix ?? null,
    primaryMaterial: vm.primaryMaterial ?? null,
    projectPhoto: vm.projectPhoto ?? null,
    sequence: vm.sequence ?? null,
    estimatedCompletion: vm.estimatedCompletion != null ? toIsoString(vm.estimatedCompletion as string) : null,
    actualCompletion: vm.actualCompletion != null ? toIsoString(vm.actualCompletion as string) : null,
    suffix: vm.suffix ?? null,
    tags: vm.tags ?? null,
    trimbleConnect: trimbleConnect ?? null,
    projectManagement: vm.projectManagement,
  };
}

export function toUpdateRequest(vm: ProjectViewModel): UpdateProjectRequest {
  // Same field set as create in fabui
  return toCreateRequest(vm) as UpdateProjectRequest;
}
