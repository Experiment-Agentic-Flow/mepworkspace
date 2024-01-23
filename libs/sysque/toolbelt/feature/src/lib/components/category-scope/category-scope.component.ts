import { Component, ElementRef, EventEmitter, HostListener, Inject, Input, Output, QueryList, ViewChild, ViewChildren, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { DxContextMenuComponent, DxSelectBoxComponent } from 'devextreme-angular';
import {
  CATEGORY_SCOPE_FACADE_TOKEN,
  ICategoryScopeFacade,
} from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';

@Component({
  selector: 'sysque-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() manageMode: boolean;
  @Output() categoryChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() defaultCategory: string;
  @Input() fittingsList: Item[];
  takeOffItems = [
    { text: '0.5x0.5' },
    { text: '0.75x0.75' },
    { text: '1x1' },
    { text: '1.25x1.25' },
    { text: '1.5x1.5' },
    { text: '2x2' },
    { text: '2.5x2.5' },
    { text: '3x3' },
    { text: '3.5x3.5' },
    { text: '4x4' },
  ];
  defaultItems: any;
  isSelectBoxVisible = false;
  itemsUpdated = false;

  constructor(@Inject(CATEGORY_SCOPE_FACADE_TOKEN) private categoryFacade: ICategoryScopeFacade) {}

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  @ViewChild(DxSelectBoxComponent) dxSelectBox: DxSelectBoxComponent;
  @ViewChild('selectBoxContainer', { read: ElementRef }) selectBoxContainer: ElementRef;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu.visible) {
        contextMenu.visible = false;
        this.itemsUpdated = false;
      }
    });

    this.fittingsList.forEach((fitting) => {
      fitting.tooltipVisible = false;
    });

    if (this.dxSelectBox && this.dxSelectBox.opened) {
      const clickedInside = this.selectBoxContainer.nativeElement.contains(event.target);
      if (!clickedInside) {
        this.dxSelectBox.opened = false;
      }
    }
  }

  updateMenuItems(item) {
    if (!this.itemsUpdated) {
      this.defaultItems = [];
      if (item.itemType === 'ElectricalTypeItems') {
        this.updateMenuItemsForElectricalTypeItems(item);
      } else if (item.itemType === 'AddDefaultItem') {
        this.updateMenuItemsForAddDefaultItems(item);
      }

      this.itemsUpdated = true;
    }
  }

  updateMenuItemsForElectricalTypeItems(item){
    if (!item.isSysQueConnectOn) {
      this.defaultItems.push({ text: 'Copy' }, { text: 'Duplicate' });
      if (!item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Edit' }, { text: 'Delete' });
      }
      if (item.id != null && item.id != '' && item.shape != 'CustomContent') {
        this.defaultItems.push({ text: 'Download latest fitting' });
      }
    } else {
      this.defaultItems.push({ text: 'Take Off', items: this.takeOffItems });
    }
  }

  updateMenuItemsForAddDefaultItems(item){
    if (!item.isSysQueConnectOn && item.Shape != 'Assemblies') {
      this.defaultItems.push({ text: 'Copy' });
    }
    
    this.checkOptionsTakeOffAndTakeOffCuIn(item);

    if (!item.isSysQueConnectOn) {
      if (item.shape != 'CustomContent' && item.shape != 'Accessories' && item.shape != 'Assemblies'
          && item.shape != 'BuildingLayout' && item.shape != 'Equipment') {
        this.optionsForOtherShapes(item);
      } else if (item.shape === 'CustomContent' || item.shape === 'BuildingLayout' || item.shape === 'Accessories'
                  || item.shape === 'Equipment' || item.shape === 'Assemblies') {
        this.optionsForSelectedShapes(item);
      }
    }
  }

  checkOptionsTakeOffAndTakeOffCuIn(item) {
    if (item.isHanger == null || (item.isHanger == '' && !item.isEnabled)) {
      this.defaultItems.push({ text: 'Take Off', items: this.takeOffItems });
      if (item.offSetType != null && item.offSetType != '' && item.fittingType == 'MultiPort'
          && !item.offSetType.includes('Two Point Saddle') && !item.offSetType.includes('Kick 90')) {
        this.defaultItems.push({ text: 'Take Off-Cut In', items: this.takeOffItems });
      }
    }
  }

  optionsForOtherShapes(item){
    if (!item.isEnabled) {
      if (!item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Edit' }, { text: 'Delete' });
      }
      if (!((item.fittingType === 'LadderCableTrayTee' || item.fittingType === 'ChannelCableTrayTee') && !(item.bendType === null || item.bendType === ''))
          && !(item.offSetType != null && item.offSetType.includes('saddle'))
          && !(item.offSetType != null && item.shape != 'Conduit' && item.offSetType.includes('stub'))
      ) {
        if (item.isDefault) {
          this.defaultItems.push({ text: 'Remove default' });
        } else {
          this.defaultItems.push({ text: 'Set as default' });
        }
      }
      this.defaultItems.push({ text: 'Disable' });
    } else if (item.isEnabled) {
      this.defaultItems.push({ text: 'Enable' });
      if (!item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Delete' });
      }
    }
    this.defaultItems.push({ text: 'Download Latest Fitting' });
  }

  optionsForSelectedShapes(item){
    if (item.isHanger && !item.disableFor) {
      if (this.defaultCategory === 'Conduit' || this.defaultCategory === 'FieldFabConduit') {
        this.defaultItems.push({ text: 'Take Off as MultiRack Hanger', items: this.takeOffItems });
      }
      this.defaultItems.push({ text: 'Place Hanger' });
    }
    if (!item.isEnabled && item.shape != 'Assemblies' && !item.isEditViewSettings) {
      this.defaultItems.push({ text: 'Edit' });
    }
    if (!item.isEditViewSettings) {
      this.defaultItems.push({ text: 'Delete' });
    }
    if (item.shape != 'Assemblies' && item.shape != 'CustomContent' && item.id != null) {
      this.defaultItems.push({ text: 'Download Latest Fitting' });
    }
  }

  onContextMenuShowing(event) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

  onCategoryChanged(e: any) {
    this.defaultCategory = e.value;
    this.categoryChanged.emit(e);
  }

  tooltipMouseEnter(i: number) {
    this.categoryFacade.getLocalStorageUpdate().next('tooltipenter');

    for (let index = 0; index < this.fittingsList.length; index++) {
      index === i
        ? (this.fittingsList[index].tooltipVisible = true)
        : (this.fittingsList[index].tooltipVisible = false);
    }
  }

  tooltipMouseLeave(e: any, i: number) {
    for (let index = 0; index < this.fittingsList.length; index++) {
      if (e?.relatedTarget?.classList?.contains('dx-popover-arrow') && index === i) {
        this.fittingsList[i].tooltipVisible = true;
      } else {
        this.fittingsList[index].tooltipVisible = false;
      }
    }
  }
}
