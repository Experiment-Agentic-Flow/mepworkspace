//import { Quote } from "./quote";

// export interface SubContractors {
//   id: string;
//   name?: string;
//   quotes?: Quote[];
//   preAdjustTotal?: number;
//   tax?: number;
//   markup?:number;
//   overhead?: number;
//   total?: number;
// }
export interface ContractPayloadModel
{
    id: string;
    estimateId: string;
    groups: SubContractorGroup[];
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

export interface SubContractor
{
    id: string;
    name: string;
    using: boolean;
    lumpSum: number;
    deleted: boolean;
}