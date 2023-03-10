export class JobDetails {
  id!: string;
  branch!: string;
  requestType!: string;
  requested!: string;
  contractor!: string;
  requestedBy!: string;
  priceColumn!: string;
  items!: number;
  mainItem!: number;
  altOnly!: number;
  noPrice!: number;
  noMatch!: number;
  mainItemPercentage?: number;
  altOnlyPercentage?: number;
  noPricePercentage?: number;
  noMatchPercentage?: number;
}
