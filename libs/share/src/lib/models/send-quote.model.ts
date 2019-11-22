import { VendorInfo } from "./vendor-info.model";

export interface SendQuote {
  quoteName: string;
  estimatorName: string;
  estimatorEmail: string;
  numItems: number;
  vendors: VendorInfo[];
  documentType: string;
  message: string;
}