import { EventEmitter } from "@angular/core";
import { ActiveArea } from "@hcworkspace/hcui/item-manager/data-access";
import { MEPToolbarItem } from "@hcworkspace/shared/user-interface/mep-toolbar";

export interface ItemManagerChildComponent {

  editItem(): void;
  addItem(itemType): void;
  deleteItem(): void;
  clearSelectedItem(): void;
  importFiles(): void;
  itemSelected: EventEmitter<any>;
  toolbarItems?: MEPToolbarItem[];
  activeArea: ActiveArea;
}
