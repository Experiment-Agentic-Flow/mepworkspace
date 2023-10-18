import { Injectable } from '@angular/core';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

@Injectable({
  providedIn: 'root',
})
export class BomsService {
  constructor(private projectsFacade: SxuiProjectsFacade) {}

  async loadAllBoms(projectId: string): Promise<BomModel[]> {
    let boms: BomModel[] = [];

    const response = await this.loadBomsByProjectId(projectId);
    boms = [...response.boms];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadBomsByProjectId(projectId, index);
      boms = boms.concat(nextPageResponse.boms);
    }

    return boms;
  }

  async loadBomsByProjectId(
    projectId: string,
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ boms: BomModel[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadBoms(projectId, pageNumber, pageSize);
      this.projectsFacade.boms$.subscribe((response) => {
        if (response && response.items) {
          resolve({ boms: response.items, totalPages: response.totalPages });
        }
      });
    });
  }
}
