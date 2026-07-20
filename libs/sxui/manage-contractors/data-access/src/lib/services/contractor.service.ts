import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  BatchResponse,
  ContactResponseItem,
  Contractor,
  DistributorResponse,
  Relationship,
} from '@hcworkspace/sxui/manage-contractors/model';
import { Observable } from 'rxjs';
import { CONTRACTOR_BASE_URI } from '@hcworkspace/sxui/manage-contractors/tokens';

@Injectable({
  providedIn: 'root',
})
export class ContractorService {
  constructor(
    @Inject(CONTRACTOR_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getContractorDetails(contractorIds: string[]): Observable<BatchResponse<ContactResponseItem>> {
    const body = { userIds: contractorIds };
    const url = `${this.baseUri}/v1/contacts`;
    return this.httpClient.post<BatchResponse<ContactResponseItem>>(url, body);
  }

  mapToContractor(
    contractorDetails: ContactResponseItem[],
    distributorsBranches: DistributorResponse[],
    relationships: Relationship[]
  ) {
    const contractors: Contractor[] = [];

    distributorsBranches.forEach((distributorBranch) => {
      const distributorId = distributorBranch.id;
      const distributorRelationships = relationships?.filter((x) => x.relationship.distributor.id === distributorId);

      distributorRelationships.forEach((relationship) => {
        const contractorDetail = contractorDetails?.find(
          (x) => x.item.contractor.id === relationship.relationship.contractor.id
        );

        if (contractorDetail !== undefined) {
          const contractor = new Contractor();

          contractor.users = [];
          contractor.branch = distributorBranch.branchName;
          contractor.address = distributorBranch.address.address1;
          contractor.status = relationship.relationship.status;
          contractor.statusDate = relationship.relationship.statusUtc;
          contractor.companyAddress = contractorDetail.item.contractor.address.address1;
          contractor.contractorEmail = contractorDetail.item.email;
          contractor.priceColumn = relationship.priceColumn;
          contractor.accountNumber = relationship.accountNumber;
          contractor.supplierCompanyName = distributorBranch.branchName;
          contractor.user = contractorDetail.item.name;
          contractor.phone = distributorBranch.phone;
          contractor.contractorName = contractorDetail.item.contractor.name;
          contractor.companyName = contractorDetail.item.contractor.name;
          contractor.contactPerson = contractorDetail.item.name;
          contractor.contractorPhone = contractorDetail.item.contractor.phone;
          contractor.relationshipId = relationship.relationship.id;
          contractor.pricingEnabled = relationship.pricingEnabled;
          contractor.orderingEnabled = relationship.orderingEnabled;

          contractors.push(contractor);
        }
      });
    });

    return contractors;
  }
}
