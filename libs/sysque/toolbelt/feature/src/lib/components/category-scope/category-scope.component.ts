import { Component, ComponentFactoryResolver, EventEmitter, Input, Output, Renderer2, ViewChild, ViewContainerRef } from '@angular/core';
import { Observable } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

@Component({
  selector: 'hcworkspace-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() manageMode: boolean;
  @Output() categoryChanged: EventEmitter<any> = new EventEmitter<any>();
  defaultItems: any = [
      { label: 'Set As Default', disabled: false },
      { label: 'Download Latest Fitting', disabled: false },
      { label: 'Take Off', disabled: false, cssClass: 'item-with-icon', icon: 'chevron-right' },
      { label: 'Disable', disabled: false },
      { divider : true, disabled: true }, 
      { label: 'Copy', disabled: false },
      { label: 'Edit', disabled: false },
      { label: 'Delete', disabled: false }
  ];
  takeOffItems = [ 
    { label: 'Back', disabled: false },
    { label: '0.5x0.5', disabled: false },
    { label: '0.75x0.75', disabled: false },
    { label: '1x1', disabled: false },
    { label: '1.25x1.25', disabled: false },
    { label: '1.5x1.5', disabled: false },
    { label: '2x2', disabled: false },
    { label: '2.5x2.5', disabled: false },
    { label: '3x3', disabled: false },
    { label: '3.5x3.5', disabled: false },
    { label: '4x4', disabled: false },
   ];
  menuItems: any[] = this.defaultItems;
  isContextMenuVisible: boolean = false;
  isContextMenu2Visible: boolean = false;

  onCategoryChanged(e: any) {
    this.categoryChanged.emit(e);
  }

  handleContextMenuItem(item: string) {
    console.log(item);
    
    switch (item) {
      case 'Take Off':
        setTimeout(() => {
          this.menuItems = this.takeOffItems;
        }, 0);
        break;

    case 'Back':
      setTimeout(() => {
        this.menuItems = this.defaultItems;
      }, 0);
      break;

      default:
        this.isContextMenuVisible = false;
        break;
    }
  }
}
