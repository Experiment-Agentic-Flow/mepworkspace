import { Injectable } from "@angular/core";

@Injectable()
export abstract class ContractorsManagerDataAccessConfig {
  relationshipsManagerUrl: string;
  contractorUrl: string;
  distributorUrl: string;
}
