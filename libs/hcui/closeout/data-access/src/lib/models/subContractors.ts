
export interface ContractPayloadModel
{
    id: string;
    estimateId: string;
    groups: SubContractorGroup[];
}

export class NewContractPayloadModel implements ContractPayloadModel {

  id: string;
    estimateId: string;
    groups: SubContractorGroup[];

  constructor(contractPayloadModel: Partial<ContractPayloadModel>) {
  
    Object.assign(this, contractPayloadModel);

  }
}

export interface SubContractorGroup
{
    id: string;
    name: string;
    subtotal: number;
    tax: number;
    markup: number;
    overhead: number;
    calculated: boolean;
    subContractors: SubContractor[];
    total: number;
    deleted: boolean;
}


export class NewSubContractorGroupModel implements SubContractorGroup {

    id: string;
    name: string;
    subtotal: number;
    tax: number;
    markup: number;
    overhead: number;
    calculated: boolean;
    subContractors: SubContractor[];
    total: number;
    deleted: boolean;
  
    constructor(subContractorGroup: Partial<SubContractorGroup>) {
    
      Object.assign(this, subContractorGroup);
  
    }
  }

export interface SubContractor
{
    id: string;
    name: string;
    using: boolean;
    lumpSum: number;
    deleted: boolean;
    active: boolean;
}