import { EventEmitter } from "@angular/core";

export interface ItemManagerChildComponent {

  editItem(): void;
  addItem(itemType): void;
  deleteItem(): void;
  clearSelectedItem(): void;
  itemSelected: EventEmitter<any>;
}
