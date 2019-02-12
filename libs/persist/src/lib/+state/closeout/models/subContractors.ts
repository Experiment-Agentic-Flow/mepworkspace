import { Quote } from "./quote";

export interface SubContractors {
  id: string;
  name?: string;
  quotes?: Quote[];
  preAdjustTotal?: number;
  tax?: number;
  markup?:number;
  overhead?: number;
  total?: number;
}
