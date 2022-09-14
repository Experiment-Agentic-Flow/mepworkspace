import { Guid } from "guid-typescript";
import { TextInputLogic } from "libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic";
import { KeyQuantityType } from "../../../data-access/src/lib/models/viewmodel/keyquantitytype";

export class EditingKeyQuantityTypeRow {
  keyQuantityType: KeyQuantityType;
  isNewItem = false;

  constructor(keyQuantityType: KeyQuantityType, isNewItem = false) {
    this.isNewItem = isNewItem;
    
    if (this.isNewItem && ! keyQuantityType.id)
      keyQuantityType.id = Guid.create().toString(); // we allow multiple new items, so we don't rely on blank id to find the newly created item
 
    this.keyQuantityType = keyQuantityType;
  }

  //nameInput: TextInputComponent;
  nameLogic: TextInputLogic = new TextInputLogic();

  get name(): string {return this.keyQuantityType.name;}
  set name(value: string) { this.keyQuantityType.name = value;}
  get id(): string {return this.keyQuantityType.id;}
  set id(value: string) { this.keyQuantityType.name = value;}
  get lastModified(): Date {return this.keyQuantityType.lastModified;}
  set lastModified(value: Date) { this.keyQuantityType.lastModified = value;}
}
