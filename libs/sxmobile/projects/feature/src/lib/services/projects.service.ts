import { Injectable } from '@angular/core';
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  async loadAllProjects(pageNumber = 1, pageSize = 100) {
    this.projectsFacade.refreshProjects();

    const response = await this.loadProjectsPerPage(pageNumber, pageSize);

    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadProjectsPerPage(index, pageSize);
    }
  }

  async loadProjectsPerPage(
    pageNumber: number,
    pageSize: number
  ): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadProjects(pageNumber, pageSize);
      this.projectsFacade.allUserProjects$.subscribe((response) => {
        if (response?.totalPages) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }
}
