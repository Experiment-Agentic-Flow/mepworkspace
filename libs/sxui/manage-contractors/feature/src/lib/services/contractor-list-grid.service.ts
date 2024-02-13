import { Injectable } from '@angular/core';
import { ContactResponseItem, DistributorResponse, Relationship } from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';

@Injectable({
  providedIn: 'root'
})
export class ContractorListGridService {
  distributorsBranches: DistributorResponse[];
  relationships: Relationship[];

  constructor(private manageContractorsFacade: ManageContractorsFacade) {
  }

  async loadAllDistributors() {
    this.manageContractorsFacade.resetContractorsGridData();
    this.distributorsBranches = [];
    this.relationships = [];

    const distributorBranches = await this.loadDistributorBranchesByPage();
    this.distributorsBranches = this.distributorsBranches.concat(distributorBranches.distributors);
    const relationships = await this.loadRelationshipsByPage();
    this.relationships = this.relationships.concat(relationships.relationships);

    for (let index = 2; index <= distributorBranches.totalPages; index++) {
      const nextBranchesPageResponse = await this.loadDistributorBranchesByPage(index);
      const nextRelationshipsPageResponse = await this.loadRelationshipsByPage(index);
      this.distributorsBranches = this.distributorsBranches.concat(nextBranchesPageResponse.distributors);
      this.relationships = this.relationships.concat(nextRelationshipsPageResponse.relationships);
    }

    await this.loadContractorDetails();
  }

  async loadRelationshipsByPage(pageNumber = 1): Promise<{
    relationships: Relationship[];
    totalPages: number
  }> {
    return new Promise((resolve) => {
      const distributorIds = [];
      this.distributorsBranches.forEach((distributor) => {
        distributorIds.push(distributor.id);
      });
      this.manageContractorsFacade.loadAllRelationships(pageNumber, distributorIds, 100);

      this.manageContractorsFacade.getAllRelationships$
        .subscribe((response) => {
          if (response !== null && response?.items.length > 0) {
            resolve({ relationships: response.items, totalPages: response.totalPages });
          }
        });
    });
  }

  async loadDistributorBranchesByPage(
    pageNumber = 1
  ): Promise<{
    distributors: DistributorResponse[];
    totalPages: number
  }> {
    return new Promise((resolve) => {
      this.manageContractorsFacade.loadDistributorBranches(pageNumber);
      this.manageContractorsFacade.getDistributorBranches$
        .subscribe((distributorResponse) => {
          if (distributorResponse !== null && distributorResponse?.items.length > 0) {
            resolve({ distributors: distributorResponse.items, totalPages: distributorResponse.totalPages });
          }
        });
    });
  }

  async loadContractorDetails(): Promise<
    ContactResponseItem[]
  > {
    return new Promise((resolve) => {
      const contractorUserIds = [];
      this.relationships.forEach((element) => {
        contractorUserIds.push(element.contractorPointOfContact);
      });

      this.manageContractorsFacade.loadContractorDetails(contractorUserIds);
      this.manageContractorsFacade.getContractorDetails$
        .subscribe((contractorDetailsResponse) => {
          if (contractorDetailsResponse) {
            resolve(contractorDetailsResponse.items);
          }
        });
    });
  }

}
