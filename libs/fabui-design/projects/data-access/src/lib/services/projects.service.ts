import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  Project,
  ProjectAggregateStats,
  ProjectPriority,
  ProjectStatus,
} from '@hcworkspace/fabui-design/projects/models';
import { FABUI_DESIGN_CORSA_API_URI } from '@hcworkspace/fabui-design/shared/util';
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
  ): Observable<{ projects: Project[]; totalCount: number; stats: ProjectAggregateStats }> {
    const searchParams = {
      // Optional params:
      // status: undefined,
      // priority: undefined,
      // projectType: undefined,
      // materialType: undefined,
      // location: undefined,
      // searchTerm: undefined,
      pagination: {
        page: page,
        pageSize: pageSize,
        sortBy: 'name',
        sortOrder: 'asc',
      },
    };
    return this.httpClient.post<ProjectsSearchResponseDto>(`${this.corsaApiUri}/project/search`, searchParams).pipe(
      map((result) => {
        const pagination = result.pagination;
        return {
          projects: result.projects,
          totalCount: pagination.totalCount,
          stats: result.stats || {
            totalActiveProjects: 0,
            totalAvgCompletion: 0,
          },
        };
      })
    );
  }

  createProject(projectData: Partial<Project>): Observable<Project> {
    const validProject = this.validateProjectData({ ...projectData });
    return this.httpClient.post<Project>(`${this.corsaApiUri}/project`, validProject);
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
