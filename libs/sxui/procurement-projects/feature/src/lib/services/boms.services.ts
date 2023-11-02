import { Injectable } from '@angular/core';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class BomsService {
  constructor(private projectsFacade: SxuiProjectsFacade) {}

  async loadAllBoms(projectId = '', pageNumber = 1, pageSize = 100) {
    this.projectsFacade.refreshBoms();

    const response = await this.loadBomsPerPage(projectId, pageNumber, pageSize);

    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadBomsPerPage(projectId, index, pageSize);
    }
  }

  async loadBomsPerPage(
    projectId: string,
    pageNumber: number,
    pageSize: number
  ): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadBoms(projectId, pageNumber, pageSize);
      this.projectsFacade.boms$.subscribe((response) => {
        if (response) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }
}
