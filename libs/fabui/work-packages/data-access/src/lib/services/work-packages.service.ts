import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import {
  ICreateWorkPackageRequest,
  ISearchWorkPackagesRequest,
  IUpdateWorkPackageRequest,
  IWorkPackage,
  WorkPackageCreationDefaults,
  WorkPackageStatus,
  PaginationMetadata,
} from '@hcworkspace/fabui/work-packages/model';
import { Observable, delay, of } from 'rxjs';
import { WorkPackagesDataAccessConfig } from '../config/work-packages.config';

export interface PaginatedResponse<T> {
  data?: T[];
  pagination?: PaginationMetadata;
}

export type SearchWorkPackagesResponse = PaginatedResponse<IWorkPackage>;

@Injectable({ providedIn: 'root' })
export class WorkPackagesService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(WorkPackagesDataAccessConfig);
  private readonly useMockData = true;

  // TODO(API): Remove mock state and rely on backend once FAB-268 is done.
  private readonly mockProjects: Record<string, { name: string; color: string }> = {
    'project-001': { name: 'Mercury Tower', color: '#1f77b4' },
    'project-002': { name: 'Atlas Hospital', color: '#2ca02c' },
  };
  private readonly mockWorkshops: Record<string, { name: string }> = {
    'workshop-001': { name: 'Shop A' },
    'workshop-002': { name: 'Shop B' },
    'workshop-003': { name: 'Remote Team' },
  };
  private mockWorkPackages: IWorkPackage[] = [
    {
      id: 'wp-001',
      prefix: 'MEP',
      number: 1001,
      name: 'MEP-1001',
      project: { id: 'project-001', name: 'Mercury Tower', color: '#1f77b4' },
      description: 'Initial routing package for east wing.',
      status: 'Ready',
      workshop: { id: 'workshop-001', name: 'Shop A' },
      dueDate: '2026-05-15T00:00:00.000Z',
      vdcDueDate: '2026-05-10T00:00:00.000Z',
      fabricationStartDate: '2026-05-16T00:00:00.000Z',
      tags: ['hvac', 'priority'],
      createdAt: '2026-04-01T12:00:00.000Z',
      updatedAt: '2026-04-15T08:00:00.000Z',
    },
    {
      id: 'wp-002',
      prefix: 'ELEC',
      number: 205,
      name: 'ELEC-205',
      project: { id: 'project-001', name: 'Mercury Tower', color: '#1f77b4' },
      description: 'Panel board rough-in package.',
      status: 'In Progress',
      workshop: { id: 'workshop-002', name: 'Shop B' },
      dueDate: '2026-05-20T00:00:00.000Z',
      vdcDueDate: null,
      fabricationStartDate: '2026-05-22T00:00:00.000Z',
      tags: ['electrical'],
      createdAt: '2026-04-02T10:00:00.000Z',
      updatedAt: '2026-04-20T09:00:00.000Z',
    },
    {
      id: 'wp-003',
      prefix: 'PLMB',
      number: 42,
      name: 'PLMB-42',
      project: { id: 'project-002', name: 'Atlas Hospital', color: '#2ca02c' },
      description: 'Vertical riser spools.',
      status: 'Draft',
      workshop: null,
      dueDate: null,
      vdcDueDate: null,
      fabricationStartDate: null,
      tags: ['plumbing'],
      createdAt: '2026-04-03T14:00:00.000Z',
      updatedAt: '2026-04-03T14:00:00.000Z',
    },
  ];

  searchWorkPackages(
    request: ISearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<PaginatedResponse<IWorkPackage>> {
    if (this.useMockData) {
      return of(this.searchMock(request)).pipe(delay(200));
    }

    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<PaginatedResponse<IWorkPackage>>(
      `${this.dataAccessConfig.corsaApiUrl}/workpackage/search`,
      request,
      options
    );
  }

  getWorkPackage(id: string, apiMessagesContext?: string): Observable<IWorkPackage> {
    if (this.useMockData) {
      const found = this.mockWorkPackages.find((wp) => wp.id === id);
      if (!found) {
        throw new Error(`Work package not found: ${id}`);
      }

      return of(found).pipe(delay(200));
    }

    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.get<IWorkPackage>(`${this.dataAccessConfig.corsaApiUrl}/workpackage/${id}`, options);
  }

  getCreationDefaults(
    projectId: string,
    prefix?: string,
    apiMessagesContext?: string
  ): Observable<WorkPackageCreationDefaults> {
    if (this.useMockData) {
      const defaults = this.getMockCreationDefaults(projectId, prefix);
      return of(defaults).pipe(delay(200));
    }

    const params: Record<string, string> = { projectId };
    if (prefix) {
      params['prefix'] = prefix;
    }

    const options = {
      ...this.buildContextOptions(apiMessagesContext),
      params,
    };

    return this.httpClient.get<WorkPackageCreationDefaults>(
      `${this.dataAccessConfig.corsaApiUrl}/workpackage/creation-defaults`,
      options
    );
  }

  // Backward-compatible wrappers used by the current NgRx effects
  getWorkPackagesByProject(
    projectId: string,
    request: ISearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<SearchWorkPackagesResponse> {
    return this.searchWorkPackages({ ...request, projectId }, apiMessagesContext);
  }

  // Backward-compatible wrappers used by the current NgRx effects
  getAllWorkPackages(
    request: ISearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<SearchWorkPackagesResponse> {
    return this.searchWorkPackages(request, apiMessagesContext);
  }

  createWorkPackage(request: ICreateWorkPackageRequest, apiMessagesContext?: string): Observable<IWorkPackage> {
    if (this.useMockData) {
      const created = this.createMock(request);
      return of(created).pipe(delay(200));
    }

    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<IWorkPackage>(`${this.dataAccessConfig.corsaApiUrl}/workpackage`, request, options);
  }

  updateWorkPackage(
    id: string,
    request: IUpdateWorkPackageRequest,
    apiMessagesContext?: string
  ): Observable<IWorkPackage> {
    if (this.useMockData) {
      return of(this.updateMock(id, request)).pipe(delay(200));
    }

    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.put<IWorkPackage>(`${this.dataAccessConfig.corsaApiUrl}/workpackage/${id}`, request, options);
  }

  deleteWorkPackage(id: string, apiMessagesContext?: string): Observable<void> {
    if (this.useMockData) {
      this.mockWorkPackages = this.mockWorkPackages.filter((wp) => wp.id !== id);
      return of(void 0).pipe(delay(200));
    }

    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/workpackage/${id}`, options);
  }

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    return apiMessagesContext ? { context: withApiMessagesContext(apiMessagesContext) } : {};
  }

  private getMockCreationDefaults(projectId: string, prefix?: string): WorkPackageCreationDefaults {
    const projectPackages = this.mockWorkPackages
      .filter((wp) => wp.project.id === projectId)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    const lastPrefix = prefix ?? projectPackages[0]?.prefix ?? '';
    const nextNumber = this.getNextNumber(lastPrefix || 'WP');

    return {
      lastPrefix,
      nextNumber,
    };
  }

  private searchMock(request: ISearchWorkPackagesRequest): SearchWorkPackagesResponse {
    const source = [...this.mockWorkPackages];
    const filtered = source
      .filter((wp) => !request.projectId || wp.project.id === request.projectId)
      .filter((wp) => !request.statuses?.length || request.statuses.some((status) => status === wp.status))
      .filter(
        (wp) =>
          !request.workshopIds?.length ||
          (wp.workshop?.id ? request.workshopIds.includes(wp.workshop.id) : false)
      )
      .filter((wp) => !request.tags?.length || request.tags.some((tag) => wp.tags.includes(tag)))
      .filter((wp) => this.matchesKeyword(wp, request.keyword))
      .filter((wp) => this.inDateRange(wp.dueDate, request.dueDateFrom, request.dueDateTo))
      .filter((wp) => this.inDateRange(wp.vdcDueDate, request.vdcDueDateFrom, request.vdcDueDateTo))
      .filter((wp) => this.inDateRange(wp.fabricationStartDate, request.fabricationStartFrom, request.fabricationStartTo));

    const sorted = this.sortResults(filtered, request.sort?.field, request.sort?.direction);
    const pageNumber = request.pagination?.pageNumber ?? 1;
    const pageSize = request.pagination?.pageSize ?? 10;
    const pageIndex = Math.max(pageNumber - 1, 0);
    const start = pageIndex * pageSize;
    const data = sorted.slice(start, start + pageSize);
    const totalItems = sorted.length;
    const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);

    return {
      data,
      pagination: {
        pageIndex,
        pageSize,
        totalItems,
        totalPages,
        hasPrevious: pageIndex > 0,
        hasNext: pageIndex + 1 < totalPages,
      },
    };
  }

  private createMock(request: ICreateWorkPackageRequest): IWorkPackage {
    const now = new Date().toISOString();
    const nextId = `wp-${(this.mockWorkPackages.length + 1).toString().padStart(3, '0')}`;
    const number = request.number ?? this.getNextNumber(request.prefix);
    const project = this.toProjectAssociation(request.projectId);
    const workshop = request.workshopId ? this.toWorkshopAssociation(request.workshopId) : null;
    const status = this.toStatus(request.status, 'Draft');

    const created: IWorkPackage = {
      id: nextId,
      prefix: request.prefix,
      number,
      name: `${request.prefix}-${number}`,
      project,
      description: request.description ?? null,
      status,
      workshop,
      dueDate: request.dueDate ?? null,
      vdcDueDate: request.vdcDueDate ?? null,
      fabricationStartDate: request.fabricationStartDate ?? null,
      tags: request.tags ?? [],
      createdAt: now,
      updatedAt: now,
    };

    this.mockWorkPackages = [...this.mockWorkPackages, created];
    return created;
  }

  private updateMock(id: string, request: IUpdateWorkPackageRequest): IWorkPackage {
    const existing = this.mockWorkPackages.find((wp) => wp.id === id);
    if (!existing) {
      throw new Error(`Work package not found: ${id}`);
    }

    const updated: IWorkPackage = {
      ...existing,
      status: request.status !== undefined ? this.toStatus(request.status, existing.status) : existing.status,
      workshop:
        request.workshopId !== undefined
          ? request.workshopId
            ? this.toWorkshopAssociation(request.workshopId)
            : null
          : existing.workshop,
      description: request.description !== undefined ? request.description : existing.description,
      dueDate: request.dueDate !== undefined ? request.dueDate : existing.dueDate,
      vdcDueDate: request.vdcDueDate !== undefined ? request.vdcDueDate : existing.vdcDueDate,
      fabricationStartDate:
        request.fabricationStartDate !== undefined ? request.fabricationStartDate : existing.fabricationStartDate,
      tags: request.tags !== undefined ? request.tags ?? [] : existing.tags,
      updatedAt: new Date().toISOString(),
    };

    this.mockWorkPackages = this.mockWorkPackages.map((wp) => (wp.id === id ? updated : wp));
    return updated;
  }

  private toProjectAssociation(projectId: string): IWorkPackage['project'] {
    const project = this.mockProjects[projectId];
    if (project) {
      return { id: projectId, name: project.name, color: project.color };
    }

    return { id: projectId, name: `Project ${projectId}`, color: '#6a6e79' };
  }

  private toWorkshopAssociation(workshopId: string): NonNullable<IWorkPackage['workshop']> {
    const workshop = this.mockWorkshops[workshopId];
    return { id: workshopId, name: workshop?.name ?? `Workshop ${workshopId}` };
  }

  private getNextNumber(prefix: string): number {
    const numbers = this.mockWorkPackages.filter((wp) => wp.prefix === prefix).map((wp) => wp.number);
    return numbers.length ? Math.max(...numbers) + 1 : 1;
  }

  private toStatus(status: string | undefined, fallback: WorkPackageStatus): WorkPackageStatus {
    const allowed: WorkPackageStatus[] = ['Draft', 'Ready', 'In Progress', 'At Risk', 'Complete'];
    return status && allowed.includes(status as WorkPackageStatus) ? (status as WorkPackageStatus) : fallback;
  }

  private matchesKeyword(workPackage: IWorkPackage, keyword?: string | null): boolean {
    if (!keyword?.trim()) {
      return true;
    }

    const value = keyword.toLowerCase();
    const haystack = [
      workPackage.name,
      workPackage.prefix,
      workPackage.description ?? '',
      workPackage.project.name,
      workPackage.workshop?.name ?? '',
      ...workPackage.tags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(value);
  }

  private inDateRange(value: string | null, from?: string | null, to?: string | null): boolean {
    if (!from && !to) {
      return true;
    }
    if (!value) {
      return false;
    }

    const source = Date.parse(value);
    const fromDate = from ? Date.parse(from) : Number.NEGATIVE_INFINITY;
    const toDate = to ? Date.parse(to) : Number.POSITIVE_INFINITY;

    return source >= fromDate && source <= toDate;
  }

  private sortResults(
    workPackages: IWorkPackage[],
    field?: string,
    direction: 'asc' | 'desc' = 'asc'
  ): IWorkPackage[] {
    if (!field) {
      return workPackages;
    }

    const sorted = [...workPackages].sort((a, b) => {
      const left = this.getSortValue(a, field);
      const right = this.getSortValue(b, field);
      if (left < right) {
        return -1;
      }
      if (left > right) {
        return 1;
      }
      return 0;
    });

    return direction === 'desc' ? sorted.reverse() : sorted;
  }

  private getSortValue(workPackage: IWorkPackage, field: string): string | number {
    switch (field.toLowerCase()) {
      case 'number':
        return workPackage.number;
      case 'name':
        return workPackage.name;
      case 'status':
        return workPackage.status;
      case 'duedate':
        return workPackage.dueDate ?? '';
      case 'updatedat':
        return workPackage.updatedAt;
      case 'createdat':
        return workPackage.createdAt;
      default:
        return workPackage.name;
    }
  }
}
