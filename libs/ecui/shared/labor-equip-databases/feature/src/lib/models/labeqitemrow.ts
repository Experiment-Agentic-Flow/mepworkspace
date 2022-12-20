import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TextInputLogic, TextInputValidator } from "@hcworkspace/ecui/ui-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TableId } from "./tables";

// basic record interface to cover all labeq items this panel manages
export interface LabEqItem {
  id: string, 
  code?: string, 
  name: string, 
  lastModified: Date;
  isDeleted: boolean;  
}

// this is a view  model for rows in the labeq tables
export class LabEqItemRow {
  public labEqItem: LabEqItem;
  public isNewItem = false;
  public maxLengthName = 0;
  public maxLengthCode = 0;
  public numberOfTradesOrPieces = 0;
  public numberOfCrewsOrFleets = 0;
  public numberOfRateTables = 0;
  public crewFleetQuantity = 0;
  
  // the TableComponent expects textinput logic fields with the name "<propertyname>Logic" for fields you want inline editing for
  nameLogic: TextInputLogic = new TextInputLogic();
  codeLogic: TextInputLogic = new TextInputLogic();

  constructor(public tableId: TableId, labeqItem: LabEqItem, isNewItem = false) {
    this.isNewItem = isNewItem;
    
    if (this.isNewItem && ! labeqItem.id)
      labeqItem.id = FieldUtils.createGuidString(); // we allow multiple new items, so we don't rely on blank id to find the newly created item

    if (labeqItem.name == undefined)
      labeqItem.name = "";

    this.labEqItem = labeqItem;

    if (tableId === TableId.trades) {
      this.maxLengthCode = LabEqTradeDto.constraints.code.maxLength;
      this.maxLengthName = LabEqTradeDto.constraints.name.maxLength;
    } else if (tableId === TableId.crews) {
      this.maxLengthCode = LabEqCrewDto.constraints.code.maxLength;
      this.maxLengthName = LabEqCrewDto.constraints.name.maxLength;
    } else if (tableId === TableId.rateTables) {
      this.maxLengthCode = LabEqRateTableDto.constraints.code.maxLength;
      this.maxLengthName = LabEqRateTableDto.constraints.name.maxLength;
    } else if (tableId === TableId.blends) {
      this.maxLengthCode = LabEqBlendedRateTableDto.constraints.code.maxLength;
      this.maxLengthName = LabEqBlendedRateTableDto.constraints.name.maxLength;
    } else if (tableId === TableId.databases) {
      this.maxLengthName = LabEqDbDto.constraints.name.maxLength;
    }

    this.codeLogic.validatorKey = () => this.validateCodeKey();
    this.nameLogic.validatorKey = () => this.validateNameKey();
  }

  validateCodeKey(): boolean {
    return TextInputValidator.validateMaxLength(this.codeLogic, this.maxLengthCode);
  }

  validateNameKey(): boolean {
      return TextInputValidator.validateMaxLength(this.nameLogic, this.maxLengthName);
  }

  // getters and setters of the fields the UI needs access to.  This makes code much more readable and allows seamless use of
  // the DTO (if that is what is stored in labEqItem), and the labEqItemRow.  Both have "fields" that refers to the same data, so
  // no need to copy data around.  And getters/setter use no space in the records.  Small performance hit with getters vs properties,
  // but so little it is of no real concern
  get code(): string {return this.labEqItem.code ?? "";}
  set code(value: string) { this.labEqItem.code = value;}
  get name(): string {return this.labEqItem.name;}
  set name(value: string) { this.labEqItem.name = value;}
  get id(): string {return this.labEqItem.id;}
  set id(value: string) { this.labEqItem.name = value;}
  get lastModified(): Date {return this.labEqItem.lastModified;}
  set lastModified(value: Date) { this.labEqItem.lastModified = value;}
  get isDeleted(): boolean {return this.labEqItem.isDeleted;}
  set isDeleted(value: boolean) { this.labEqItem.isDeleted = value;}  
}