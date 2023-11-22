// https://dev-supply-chain.mepdevelopment.net/contractor/swagger/index.html

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  BatchResponse,
  ContactResponseItem,
  Contractor,
  DistributorResponse,
  Relationship
} from '@hcworkspace/sxui/manage-contractors/model';
import { Observable } from 'rxjs';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';


const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root'
})
export class ContractorService {

  constructor(private httpClient: HttpClient, private config: ContractorsManagerDataAccessConfig) {
  }

  getContractorDetails(contractorIds: string[]): Observable<BatchResponse<ContactResponseItem>> {
    const body = { userIds: contractorIds };
    const url = `${this.config.contractorUrl}/${defaultVersion}/contacts`;
    return this.httpClient.post<BatchResponse<ContactResponseItem>>(url, body);
  }


  mapToContractor(contractorDetails: ContactResponseItem[], distributorsBranches: DistributorResponse[], relationships: Relationship[]) {

    var contractors: Contractor[] = [];
    for (var i = 0; i < distributorsBranches.length; i++) {

      var contractor = new Contractor();
      var contractorDetail: ContactResponseItem = undefined;
      var relationship = relationships.find(x => x.relationship.distributor.id === distributorsBranches[i].id);

      if (relationship !== undefined) {
        contractorDetail = contractorDetails.find(x => x.item.contractor.id === relationship.relationship.contractor.id);
      }

      if (contractorDetail !== undefined) {
        contractor.users = [];
        contractor.branch = distributorsBranches[i].branchName;
        contractor.address = distributorsBranches[i].address.address1;
        contractor.status = relationship.relationship.status;
        contractor.statusDate = relationship.relationship.statusUtc;
        contractor.companyAddress = contractorDetail.item.contractor.address.address1;
        contractor.contractorEmail = contractorDetail.item.email;
        contractor.priceColumn = relationship.priceColumn;
        contractor.accountNumber = relationship.accountNumber;
        contractor.supplierCompanyName = distributorsBranches[i].branchName;
        contractor.user = contractorDetail.item.name;
        contractor.phone = distributorsBranches[i].phone;
        contractor.contractorName = contractorDetail.item.contractor.name;
        contractor.companyName = contractorDetail.item.contractor.name;
        contractor.contactPerson = contractorDetail.item.name;
        contractor.contractorPhone = contractorDetail.item.contractor.phone;
        contractor.relationshipId = relationship?.relationship?.id;
        contractor.pricingEnabled = relationship?.pricingEnabled;
        contractor.orderingEnabled = relationship?.orderingEnabled;

        contractors.push(contractor);
      }
    }

    return contractors;
  }
}



