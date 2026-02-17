import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Project, ProjectAggregateStats, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly API_SERVICE_BASE_URI = inject(API_SERVICE_BASE_URI);

  constructor(private httpClient: HttpClient) {}

  getProjects(
    page: number = 1,
    pageSize: number = 100
  ): Observable<{ projects: Project[]; totalCount: number; stats: ProjectAggregateStats }> {
    const searchParams = {
      // Optional search param:
      // search: {
      //   keyword: '',
      //   fields: [],
      // },
      sort: [{ field: 'name', order: 'asc' }],
      pagination: {
        // type: 'offset',  // Default is 'offset'
        pageIndex: page - 1, // Convert to 0-based index
        pageSize: pageSize,
      },
    };
    return this.httpClient.post<any>(`${this.API_SERVICE_BASE_URI}/project/search`, searchParams).pipe(
      map((result) => {
        const pagination = result.pagination;
        return {
          projects: result.data as Project[],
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
    return this.httpClient.post<Project>(`${this.API_SERVICE_BASE_URI}/project`, validProject);
  }

  deleteProject(project: Project): Observable<Project> {
    return this.httpClient.delete<Project>(`${this.API_SERVICE_BASE_URI}/project/${project.id}`);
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
