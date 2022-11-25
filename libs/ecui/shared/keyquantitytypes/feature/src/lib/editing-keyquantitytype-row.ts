import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TextInputLogic, TextInputValidator } from "libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic";
import { KeyQuantityTypeDto } from "../../../data-access/src/lib/models/dto/keyquantitytype";
import { KeyQuantityType } from "../../../data-access/src/lib/models/viewmodel/keyquantitytype";

export class KeyQuantityTypeRow {
  public keyQuantityType: KeyQuantityType;
  public isNewItem = false;
  public nameLogic: TextInputLogic = new TextInputLogic();

  constructor(keyQuantityType: KeyQuantityType, isNewItem = false) {
    this.isNewItem = isNewItem;
    
    if (this.isNewItem && ! keyQuantityType.id)
      keyQuantityType.id = FieldUtils.createGuidString(); // we allow multiple new items, so we don't rely on blank id to find the newly created item
 
    this.keyQuantityType = keyQuantityType;

    this.nameLogic.validatorKey = () => this.validateNameKey();
  }

  validateNameKey(): boolean {
      return TextInputValidator.validateMaxLength(this.nameLogic, KeyQuantityTypeDto.constraints.name.maxLength);
  }  

  get name(): string {return this.keyQuantityType.name;}
  set name(value: string) { this.keyQuantityType.name = value;}
  get id(): string {return this.keyQuantityType.id;}
  set id(value: string) { this.keyQuantityType.name = value;}
  get lastModified(): Date {return this.keyQuantityType.lastModified;}
  set lastModified(value: Date) { this.keyQuantityType.lastModified = value;}


  
}