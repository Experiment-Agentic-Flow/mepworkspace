import { ExtractTypeEnum } from "../enums/extract-type.enum";

export interface ExtractReport {
  extractType: ExtractTypeEnum;
  pageNumber: number;
  pageSize: number;
};
