import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  Project,
  ProjectAggregateStats,
  ProjectPriority,
  ProjectStatus,
} from '@hcworkspace/fabui-design/projects/models';
import { FABUI_DESIGN_CORSA_API_URI, SearchResponse } from '@hcworkspace/fabui-design/shared/util';
import { map, Observable } from 'rxjs';

interface ProjectsSearchResponseDto {
  projects: Project[];
  pagination: {
    totalCount: number;
  };
  stats?: ProjectAggregateStats;
}

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  constructor(
    @Inject(FABUI_DESIGN_CORSA_API_URI) private corsaApiUri: string,
    private httpClient: HttpClient
  ) {}

  getProjects(
    page: number = 1,
    pageSize: number = 100
  ): Observable<SearchResponse<Project, ProjectAggregateStats>> {
    const searchParams = {
      pagination: {
        page: page,
        pageSize: pageSize,
        sortBy: 'name',
        sortOrder: 'asc',
      },
    };
    return this.httpClient.post<ProjectsSearchResponseDto>(`${this.corsaApiUri}/project/search`, searchParams).pipe(
      map((result) => {
        const totalCount = result.pagination.totalCount;
        const totalPages = pageSize > 0 ? Math.ceil(totalCount / pageSize) : 0;
        const pageIndex = Math.max(0, page - 1);
        return {
          data: result.projects,
          pagination: {
            pageIndex,
            pageSize,
            totalItems: totalCount,
            totalPages,
            hasPrevious: pageIndex > 0,
            hasNext: pageIndex < totalPages - 1,
          },
          meta: result.stats || { totalActiveProjects: 0, totalAvgCompletion: 0 },
        } as SearchResponse<Project, ProjectAggregateStats>;
      })
    );
  }

  createProject(projectData: Partial<Project>): Observable<Project> {
    const validProject = this.validateProjectData({ ...projectData });
    return this.httpClient.post<Project>(`${this.corsaApiUri}/project`, validProject);
  }

  updateProject(id: string, projectData: Partial<Project>): Observable<Project> {
    const validProject = this.validateProjectData({ ...projectData });
    return this.httpClient.patch<Project>(`${this.corsaApiUri}/project/${id}`, validProject);
  }

  deleteProject(project: Project): Observable<Project> {
    return this.httpClient.delete<Project>(`${this.corsaApiUri}/project/${project.id}`);
  }

  private validateProjectData(projectData: Partial<Project>): Partial<Project> {
    projectData.description = projectData.description || 'No description';
    projectData.status = projectData.status || ProjectStatus.Planning;
    projectData.priority = projectData.priority || ProjectPriority.Medium;
    projectData.materialType = projectData.materialType || 'mixed';
    projectData.shippingCity = projectData.city;
    projectData.shippingStreetAddress = [projectData.addressLine1, projectData.addressLine2].filter(Boolean).join(' ');
    projectData.shippingProvinceState = projectData.state;
    projectData.shippingPostalCode = projectData.postalCode;

    // Delete unneeded fields
    projectData.location = projectData.locationRegion;
    delete projectData.locationRegion;

    return projectData;
  }
}
