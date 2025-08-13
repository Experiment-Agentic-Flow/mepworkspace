import { CanvasLinkDto } from "./canvas-link-dto.model";
import { CostItemDto } from "./cost-item-dto.model";
import { PassDto } from "./pass-dto.model";

// This is the Estimate Item model as received from the backend on a get by estimateId call
export interface EstimateItemDto {
  id: string;
  customerId: string;
  applicationId: string;
  isDeleted: boolean;
  lastModified: Date;
  lastModifiedBy: string;
  lastModifiedById: string;
  created: Date;
  createdBy: string;
  createdById: string;

  costLibraryId: string;
  costLibraryItemId: string;
  estimateId: string;
  formulaId: string;
  parentItemId: string;
  assemblyHeaderId: string;
  assemblyMemberId: string;
  order: number;
  code: string;
  description: string;
  takeoffQuantity: number;
  takeoffUnit: string;
  keyQuantityType: string;
  takeoffQuantityAdjusted: number;
  takeoffQuantityMultiplier: number;
  totalUnitCost: number;
  total: number;
  grossUnitCost: number;
  grossTotal: number;
  partNumber: string;
  priceCode: string;
  note: string;
  memo: string;
  imageId: string;
  imageName: string;
  isTaxable: boolean;
  costs: { [key: string]: CostItemDto };
  workBreakDownIds: { [key: string]: string };
  canvasLinks: { [key: string]: CanvasLinkDto };
  passesByNumber: { [key: string]: PassDto };
  takeoffId: string;
}
