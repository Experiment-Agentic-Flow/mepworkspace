import type { Location } from '@hcworkspace/fabui/projects/models';
import type { Project } from './models/project.model';

function toIso(d: Date | string | undefined | null): string | undefined {
  if (d == null) {
    return undefined;
  }
  if (d instanceof Date) {
    return d.toISOString();
  }
  const x = new Date(d);
  return Number.isNaN(x.getTime()) ? undefined : x.toISOString();
}

/**
 * Raw mock seed shape. Intentionally permissive: seed rows may carry legacy flat fields
 * (`trimbleConnectProjectId`, `createdAt`, etc.) that do not exist on the canonical `Project`,
 * and may use `Date` instances for date fields that are ISO strings on the wire.
 * `normalizeMockProject` converts those into the nested Corsa-shaped fields.
 */
export type ProjectSeed = Omit<
  Partial<Project>,
  'startDate' | 'estimatedCompletion' | 'actualCompletion' | 'endDate'
> & {
  startDate?: Date | string | null;
  estimatedCompletion?: Date | string | null;
  actualCompletion?: Date | string | null;
  endDate?: Date | string | null;
  trimbleConnectProjectId?: string;
  trimbleConnectProjectName?: string;
  createdAt?: Date | string;
  createdBy?: string;
  lastModifiedAt?: Date | string;
  lastModifiedBy?: string;
};

/**
 * Ensures mock projects include nested Corsa-shaped fields (`jobsiteAddress`, `trimbleConnect`,
 * `createInfo`, `updateInfo`) and ISO date strings aligned with the real API. Accepts a permissive
 * seed shape so legacy hand-written mocks can still use flat fields without breaking type-checks.
 */
export function normalizeMockProject(p: ProjectSeed): Project {
  const line1 = (p.shippingStreetAddress as string | undefined) ?? p.addressLine1;
  const city = (p.shippingCity as string | undefined) ?? p.city;
  const state = (p.shippingProvinceState as string | undefined) ?? p.state;
  const zip = (p.shippingPostalCode as string | undefined) ?? p.postalCode;
  const country = p.shippingCountry as string | undefined;

  const jobsiteAddressFromFlat: Location | undefined =
    p.jobsiteAddress ??
    (line1 || city || state || zip || country
      ? {
          addressLine1: line1 ?? null,
          addressLine2: p.addressLine2 ?? null,
          city: city ?? null,
          stateProvince: state ?? null,
          postalCode: zip ?? null,
          country: country ?? null,
        }
      : undefined);

  const trimbleFromFlat =
    p.trimbleConnect ??
    (p.trimbleConnectProjectId
      ? {
          projectId: p.trimbleConnectProjectId,
          region: (p.locationRegion as string | undefined) ?? 'na',
        }
      : undefined);

  const created = toIso(p.createdAt);
  const modified = toIso(p.lastModifiedAt);

  const {
    trimbleConnectProjectId,
    trimbleConnectProjectName,
    createdAt,
    createdBy,
    lastModifiedAt,
    lastModifiedBy,
    ...rest
  } = p;
  void trimbleConnectProjectId;
  void trimbleConnectProjectName;
  void createdAt;
  void createdBy;
  void lastModifiedAt;
  void lastModifiedBy;

  return {
    ...(rest as Partial<Project>),
    jobsiteAddress: jobsiteAddressFromFlat,
    trimbleConnect: trimbleFromFlat,
    createInfo: p.createInfo ?? (created ? { timestamp: created, fullName: p.createdBy ?? 'mock-user' } : undefined),
    updateInfo:
      p.updateInfo ?? (modified ? { timestamp: modified, fullName: p.lastModifiedBy ?? 'mock-user' } : undefined),
    startDate: toIso(p.startDate as Date | string | undefined) ?? (p.startDate as string),
    estimatedCompletion:
      toIso(p.estimatedCompletion as Date | string | undefined) ?? (p.estimatedCompletion as string | undefined),
    actualCompletion: p.actualCompletion ? toIso(p.actualCompletion as Date | string) : undefined,
    endDate: p.endDate ? toIso(p.endDate as Date | string) : undefined,
  } as Project;
}
