import { EstimatingEntity } from './estimating-entity';
import { Estimate } from "./estimate";
import { TypeId } from './TypeId';
import { CostItemBase } from './cost-item-base';
import { Pass } from './pass';

export class EstimateItemBase extends EstimatingEntity {
  constructor(estimateOrEstimateId: string | Estimate, id: string) {
    super(estimateOrEstimateId, TypeId.EstimateItem, id);
  }

  // where this estimate item came from
  costLibraryId: string;
  costLibraryItemId: string;

  createdOn: Date;
  lastModifiedOn: Date;
  createdBy: string;
  createdById: string;
  lastModifiedBy: string;
  lastModifiedById: string;

  formulaId: string;

  code: string;
  description: string;

  protected _takeoffQuantity: number;
  get takeoffQuantity(): number {
    return this._takeoffQuantity;
  }
  set takeoffQuantity(value: number) {
    this._takeoffQuantity = value;
  }

  //takeoffQuantityAdjusted: number;
  protected _takeoffQuantityAdjusted: number;
  get takeoffQuantityAdjusted(): number {
    return this._takeoffQuantityAdjusted;
  }
  set takeoffQuantityAdjusted(value: number) {
    this._takeoffQuantityAdjusted = value;
  }

  //takeoffQuantityMultiplier: number;
  protected _takeoffQuantityMultiplier: number;
  get takeoffQuantityMultiplier(): number {
    return this._takeoffQuantityMultiplier;
  }
  set takeoffQuantityMultiplier(value: number) {
    this._takeoffQuantityMultiplier = value;
  }

  //takeoffUnit: string;
  protected _takeoffUnit: string;
  get takeoffUnit(): string {
    return this._takeoffUnit;
  }
  set takeoffUnit(value: string) {
    this._takeoffUnit = value;
  }

  protected _keyQuantityType: string;
  get keyQuantityType(): string {
    return this._keyQuantityType;
  }
  set keyQuantityType(value: string) {
    this._keyQuantityType = value;
  }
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
  // these is for the DTOs only!!!
  costs: { [costTypeCode: string]: CostItemBase };

  // this is for the DTOs only!!!
  workBreakDownIds: { [wbsTypeCode: string]: string };

  passesByNumber: { [passNumberAsString: string]: Pass } = {};

  // TODO: This is experimental
  // if has a value this is an assembly member
  parentItemId: string;

  // TODO: This is experimental
  // if has a value,  this is an assembly header
  assemblyHeaderId: string;
  assemblyMemberId: string;
  // typeId: string;
  takeoffId: string;
}
