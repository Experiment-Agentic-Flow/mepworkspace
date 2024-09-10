import { Injectable } from '@angular/core';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  async loadAllProjects(pageNumber = 1, pageSize = 100) {
    this.projectsFacade.resetProjects();

    const response = await this.loadProjectsPerPage(pageNumber, pageSize);

    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadProjectsPerPage(index, pageSize);
    }
  }

  async loadProjectsPerPage(pageNumber: number, pageSize: number): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadProjects(pageNumber, pageSize);
      this.projectsFacade.allUserProjects$.subscribe((response) => {
        if (response?.totalPages) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }

  async loadAllPresetLists(pageNumber = 1, pageSize = 100) {
    this.projectsFacade.refreshPresetLists();

    const response = await this.loadPresetListsPerPage(pageNumber, pageSize);
    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadPresetListsPerPage(index, pageSize);
    }
  }

  async loadPresetListsPerPage(pageNumber: number, pageSize: number): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadPresetLists(pageNumber, pageSize);

      this.projectsFacade.allPresetLists$.subscribe((response) => {
        if (response?.totalPages) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }

  async loadAllPurchaseLists(pageNumber = 1, pageSize = 100) {
    this.projectsFacade.refreshPurchaseLists();

    const response = await this.loadPurchaseListsPerPage(pageNumber, pageSize);
    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadPurchaseListsPerPage(index, pageSize);
    }
  }

  async loadPurchaseListsPerPage(pageNumber: number, pageSize: number): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadPurchaseLists(pageNumber, pageSize);
      this.projectsFacade.allPurchaseLists$.subscribe((response) => {
        if (response?.totalPages) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }

  async loadListProducts(searchQuery = '', pageNumber = 1, pageSize = 100) {
    this.projectsFacade.refreshListProducts();

    const response = await this.loadListProductsPerPage(searchQuery, pageNumber, pageSize);
    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadListProductsPerPage(searchQuery, index, pageSize);
    }
  }

  async loadListProductsPerPage(searchQuery: string, pageNumber: number, pageSize: number): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadListProducts(searchQuery, pageNumber, pageSize);
      this.projectsFacade.allListProducts$.subscribe((response) => {
        if (response?.totalPages) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }
}
