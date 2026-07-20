import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import type { Project as FabuiProject, SearchProjectsResponse } from '@hcworkspace/fabui/projects/models';
import type { ProjectViewModel } from '@hcworkspace/fabui-design/projects/models';
import { FABUI_DESIGN_CORSA_API_URI, mockSearchResponse, SearchResponse } from '@hcworkspace/fabui-design/shared/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { combineLatest, Observable, of, throwError } from 'rxjs';
import { catchError, concatMap, delay, filter, map, take, timeout } from 'rxjs/operators';
import {
  buildProjectListSearchRequest,
  clampPageSize,
  toCreateRequest,
  toProjectViewModel,
  toUpdateRequest,
} from '../mappers/project.mapper';
import {
  EXTRA_MOCK_PROJECTS,
  MOCK_PROJECTS,
  MOCK_TASKS,
  MOCK_WORKERS,
  computeVisiblePrototypeCorsaProjectMocks,
  MOCK_TRIMBLE_GATE_MS,
} from '../mock-database.data';
import { Project, ProjectStatus } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import { DataAccessFacade } from './facade';

// *** IMPORTANT ***
// Aggregate stats interface only used by the Sandbox projects component and will be dropped in the future...
export interface ProjectAggregateStats {
  totalActiveProjects: number;
  totalAvgCompletion: number;
}

export class ProjectSearchContractError extends Error {
  constructor(
    message: string,
    readonly payload?: unknown
  ) {
    super(message);
    this.name = 'ProjectSearchContractError';
  }
}

interface PicklistItemDto {
  value: string;
  displayName: string;
}

interface PicklistTypeDto {
  name: string;
  items: PicklistItemDto[];
}

interface PicklistsResponseDto {
  picklistTypes: PicklistTypeDto[];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function normalizeProjectSearchResult(result: unknown, requestedPage: number, requestedPageSize: number) {
  const pageIndex = Math.max(0, requestedPage - 1);
  const totalItemsFromRows = (rows: ProjectViewModel[]) => rows.length;

  if (Array.isArray(result)) {
    // eslint-disable-next-line no-console
    console.warn('[fabui-design] /project/search returned array payload; expected envelope.');
    const data = result.map((p) => toProjectViewModel(p as FabuiProject)) as Project[];
    const totalItems = totalItemsFromRows(data);
    const totalPages = requestedPageSize > 0 ? Math.ceil(totalItems / requestedPageSize) : 0;
    return {
      data,
      pagination: {
        pageIndex,
        pageSize: requestedPageSize,
        totalItems,
        totalPages,
        hasPrevious: pageIndex > 0,
        hasNext: pageIndex < totalPages - 1,
      },
      meta: {
        totalActiveProjects: 0,
        totalAvgCompletion: 0,
      },
    } as SearchResponse<Project, ProjectAggregateStats>;
  }

  const envelope = asRecord(result);
  if (!envelope) {
    throw new ProjectSearchContractError(
      'Invalid /project/search response: expected object envelope or array.',
      result
    );
  }

  const dataValue = envelope['data'];
  if (dataValue != null && !Array.isArray(dataValue)) {
    throw new ProjectSearchContractError(
      'Invalid /project/search response: `data` must be an array when present.',
      result
    );
  }

  const rows = (dataValue ?? []) as FabuiProject[];
  const data = rows.map((p) => toProjectViewModel(p)) as Project[];
  const pagination = asRecord(envelope['pagination']);
  const totalItems = typeof pagination?.['totalItems'] === 'number' ? Number(pagination['totalItems']) : data.length;
  const totalPages = requestedPageSize > 0 ? Math.ceil(totalItems / requestedPageSize) : 0;
  const totalActiveProjects =
    typeof envelope['totalActiveProjects'] === 'number' ? Number(envelope['totalActiveProjects']) : 0;
  const totalAvgCompletion =
    typeof envelope['totalAvgCompletion'] === 'number' ? Number(envelope['totalAvgCompletion']) : 0;

  return {
    data,
    pagination: {
      pageIndex,
      pageSize: requestedPageSize,
      totalItems,
      totalPages,
      hasPrevious: pageIndex > 0,
      hasNext: pageIndex < totalPages - 1,
    },
    meta: {
      totalActiveProjects,
      totalAvgCompletion,
    },
  } as SearchResponse<Project, ProjectAggregateStats>;
}

function toIso(value: string | Date | undefined): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.length) {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }
  return new Date().toISOString();
}

@Injectable({ providedIn: 'root' })
export class DataAccessService {
  constructor(
    @Inject(FABUI_DESIGN_CORSA_API_URI) private corsaApiUri: string,
    private dataAccessFacade: DataAccessFacade,
    private httpClient: HttpClient,
    private projectsFacade: ProjectsFacade
  ) {}

  private withOptionalExtraMockProjects(baseProjects: Project[]): Project[] {
    if (!this.dataAccessFacade.extraMockProjectsMode()) {
      return baseProjects;
    }
    return [...baseProjects, ...EXTRA_MOCK_PROJECTS];
  }

  getPicklists(listNames: string[]): Observable<
    {
      listName: string;
      list: { key: string; value: string }[];
    }[]
  > {
    const params = new URLSearchParams();
    listNames.forEach((name) => params.append('list', name));
    const url = `${this.corsaApiUri}/picklists?${params.toString()}`;
    return this.httpClient.get<PicklistsResponseDto>(url).pipe(
      map((result) => {
        const picklistTypes = result.picklistTypes;
        const lists = picklistTypes.map((type) => ({
          listName: type.name,
          list: type.items.map((item) => ({
            key: item.value,
            value: item.displayName,
          })),
        }));
        return lists;
      })
    );
  }

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects component and will be dropped in the future...

  getSampleStrings(): Observable<string[]> {
    // Simulate API call
    return of(['Alpha', 'Bravo', 'Charlie']);
  }

  getProjects(page: number = 1, pageSize: number = 100): Observable<SearchResponse<Project, ProjectAggregateStats>> {
    if (this.dataAccessFacade.mockDataMode()) {
      const pageIndex = Math.max(0, page - 1);

      this.projectsFacade.loadCustomerProjects();

      return combineLatest([this.projectsFacade.allUserProjects$, this.projectsFacade.isLoaded$]).pipe(
        filter(([, loaded]) => loaded),
        take(1),
        timeout({ first: MOCK_TRIMBLE_GATE_MS }),
        map(([accessibleTcProjects]) =>
          this.withOptionalExtraMockProjects(computeVisiblePrototypeCorsaProjectMocks(accessibleTcProjects))
        ),
        catchError(() => of(this.withOptionalExtraMockProjects(computeVisiblePrototypeCorsaProjectMocks(undefined)))),
        concatMap((gatedMocks) => {
          const totalActiveProjects = gatedMocks.filter((p) => p.status === ProjectStatus.Active).length;
          const totalCompletion = gatedMocks.reduce((sum, p) => sum + (p.completion ?? 0), 0);
          const totalAvgCompletion = gatedMocks.length > 0 ? Math.round(totalCompletion / gatedMocks.length) : 0;

          const response = mockSearchResponse<Project, ProjectAggregateStats>(gatedMocks, pageIndex, pageSize, {
            meta: { totalActiveProjects, totalAvgCompletion },
          });

          return of(response).pipe(delay(3000));
        })
      );
    }

    const safeSize = clampPageSize(pageSize);
    const req = buildProjectListSearchRequest(page, safeSize);

    return this.httpClient
      .post<SearchProjectsResponse | FabuiProject[] | unknown>(`${this.corsaApiUri}/project/search`, req)
      .pipe(map((result) => normalizeProjectSearchResult(result, page, safeSize)));
  }

  getProjectById(id: string): Observable<Project> {
    if (this.dataAccessFacade.mockDataMode()) {
      const availableMockProjects = this.withOptionalExtraMockProjects(MOCK_PROJECTS);
      const p = availableMockProjects.find((x) => x.id === id);
      return p ? of(p as Project).pipe(delay(100)) : throwError(() => new Error(`Project not found: ${id}`));
    }
    return this.httpClient
      .get<FabuiProject>(`${this.corsaApiUri}/project/${id}`)
      .pipe(map((p) => toProjectViewModel(p) as Project));
  }

  getUsers(): Observable<User[]> {
    // Map workers to users format
    const users: User[] = MOCK_WORKERS.map((worker) => ({
      id: worker.id,
      name: worker.name,
      email: worker.email,
      role: worker.role,
    }));
    return of(users).pipe(delay(300));
  }

  getTasks(): Observable<Task[]> {
    return of(MOCK_TASKS).pipe(delay(300));
  }

  createProject(projectData: Partial<Project>): Observable<Project> {
    if (this.dataAccessFacade.mockDataMode()) {
      const startDate = toIso(projectData.startDate as string | Date | undefined);
      const newProject = {
        ...projectData,
        id: `PROJ-${Math.random().toString(36).substring(2, 11).toUpperCase()}`,
        name: projectData.name || '',
        description: projectData.description || 'No description',
        status: (projectData.status as string) || ProjectStatus.Planning,
        startDate,
        location: projectData.location ?? '',
        locationRegion: projectData.locationRegion,
        teamSize: projectData.teamSize ?? 1,
        budget: projectData.budget ?? 0,
        spent: projectData.spent ?? 0,
        completion: projectData.completion ?? 0,
        estimatedCompletion: projectData.estimatedCompletion
          ? toIso(projectData.estimatedCompletion as string | Date)
          : startDate,
        actualCompletion: projectData.actualCompletion
          ? toIso(projectData.actualCompletion as string | Date)
          : undefined,
        color: projectData.color || '#0e416c',
        trimbleConnect: projectData.trimbleConnect ?? undefined,
        createInfo: { timestamp: new Date().toISOString(), fullName: 'current-user' },
        updateInfo: { timestamp: new Date().toISOString(), fullName: 'current-user' },
      } as Project;
      return of(newProject).pipe(delay(500));
    }
    const vm = { ...projectData } as ProjectViewModel;
    return this.httpClient
      .post<FabuiProject>(`${this.corsaApiUri}/project`, toCreateRequest(vm))
      .pipe(map((p) => toProjectViewModel(p) as Project));
  }

  updateProject(id: string, projectData: Partial<Project>): Observable<Project> {
    if (this.dataAccessFacade.mockDataMode()) {
      const updatedProject = {
        ...projectData,
        id,
        updateInfo: { timestamp: new Date().toISOString(), fullName: 'current-user' },
      } as Project;
      return of(updatedProject).pipe(delay(500));
    }
    const vm = { ...projectData, id } as ProjectViewModel;
    return this.httpClient
      .put<FabuiProject>(`${this.corsaApiUri}/project/${id}`, toUpdateRequest(vm))
      .pipe(map((p) => toProjectViewModel(p) as Project));
  }

  deleteProject(project: Project): Observable<Project> {
    if (this.dataAccessFacade.mockDataMode()) {
      return of(project).pipe(delay(500));
    }
    return this.httpClient.delete<void>(`${this.corsaApiUri}/project/${project.id}`).pipe(map(() => project));
  }
}
