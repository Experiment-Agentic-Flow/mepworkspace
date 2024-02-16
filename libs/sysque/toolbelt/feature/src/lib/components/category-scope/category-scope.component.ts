import { Component, ElementRef, EventEmitter, HostListener, Inject, Input, NgZone, Output, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Observable } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { DxContextMenuComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { CATEGORY_SCOPE_FACADE_TOKEN, ICategoryScopeFacade } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { MenuItemsFittingsConfig } from 'libs/sysque/toolbelt/data-access/src/lib/domain/menu-items-fittings-config';
import { SetRemoveDefaultReturnCodes } from '../../models/set-remove-default-return-codes';

@Component({
  selector: 'sysque-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() manageMode: boolean;
  @Output() categoryChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() defaultCategory: string;
  @Input() fittingsList: Item[];
  @Input() selectedSystem: any;
  @Input() key: string;
  windowName: string;
  fittings: Item[];
  defaultItems: any;
  isSelectBoxVisible = false;
  isMenuUpdated = false;
  isLoading = false;
  isError = false;
  loadingMessage = '';
  alertType: string;
  alertMessage: string;
  showClose = false;
  downloadProgress = 10;
  dialogTitle = '';
  dialogBody = '';
  borderColor = '';
  dockedState = new SysqueElectricalState();

  constructor(@Inject(CATEGORY_SCOPE_FACADE_TOKEN) private categoryFacade: ICategoryScopeFacade, private zone: NgZone) {}

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  @ViewChild(DxSelectBoxComponent) dxSelectBox: DxSelectBoxComponent;
  @ViewChild('selectBoxContainer', { read: ElementRef }) selectBoxContainer: ElementRef;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    this.contextMenus?.forEach((contextMenu) => {
      if (contextMenu.visible) {
        contextMenu.visible = false;
        this.isMenuUpdated = false;
      }
    });

    this.fittingsList?.forEach((fitting) => {
      fitting.tooltipVisible = false;
    });

    if (this.dxSelectBox && this.dxSelectBox.opened) {
      const clickedInside = this.selectBoxContainer.nativeElement.contains(event.target);
      if (!clickedInside) {
        this.dxSelectBox.opened = false;
      }
    }
  }

  @HostListener('document:contextmenu', ['$event'])
  onDocumentRightClick(event: MouseEvent) {
    this.isMenuUpdated = false;
  }

  updateMenuItems(item: Item){
    if(this.isMenuUpdated || !item){
      return;
    }
    switch (this.key) {
      case 'src': {
        this.windowName = 'ManageMode';
        break;
      }
      case 'adf': {
        this.windowName = 'AddFittings';
        break;
      }
      case 'sp': {
        this.windowName = 'Dockable';
        break;
      }
    }
    this.defaultItems = this.categoryFacade.menuItemsUpdate(item, this.defaultCategory, this.windowName);
    this.isMenuUpdated = true;
  }

  onContextMenuShowing(event) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

  onContextMenuItemClick($event, item: Item, i: number) {
    switch ($event.itemData.text.toLowerCase()) {
      case 'download latest fitting': {
        this.isLoading = true;
        this.loadingMessage = item.description;
        this.showClose = false;
        this.alertType = AlertType.Info;
        this.alertMessage = "<strong>Downloading</strong>" + "  " + item.description;
        this.downloadProgress = 10;
        const intervalId = setInterval(() => {
          this.zone.run(() => {
            this.downloadProgress = (this.downloadProgress || 0) + 20;
            if (this.downloadProgress >= 100) {
              clearInterval(intervalId); 
              this.isError = !this.categoryFacade.downloadFitting(item.id);
              if (!this.isError) {
                this.fittings = this.categoryFacade.getFittings(this.selectedSystem, this.defaultCategory);
                for (let index = 0; index < this.fittings.length; index++) {
                  if (this.fittings[index].description === item.description) {
                    this.fittingsList[i] = this.fittings[index];
                    this.fittingsList[i].tooltipItems = this.categoryFacade.getTooltipItemInfo(this.fittingsList[i]);
                  }
                }
              }else{
                this.dialogTitle = 'Unable to download latest fitting';
                this.dialogBody = 'Unable to download latest fitting... Please contact administrator';
              }
              this.isLoading = false;
            }
          });
        }, 1500);
        
        break;
      }
      case 'set as default':
      case 'remove default': {
        const menuItemsFittingsConfig: MenuItemsFittingsConfig = {selectedCategory: this.defaultCategory, selectedSystem: this.selectedSystem, selectedTab: this.defaultCategory};
        const isDefault = $event.itemData.text.toLowerCase() === 'set as default';
        const result: SetRemoveDefaultReturnCodes = this.categoryFacade.setRemoveDefaultFitting(item.name, menuItemsFittingsConfig, isDefault);
        switch (result) {
          case SetRemoveDefaultReturnCodes.SetAsDefault:
          case SetRemoveDefaultReturnCodes.RemoveAsDefault: {
            item.isDefault = isDefault;
            switch (item.isDefault){
              case true: { item.borderColor = '2px solid #005FB8'; break; }
              case false: { item.borderColor = 'none'; break; }
            }
            this.fittingsList[i] = item;
            this.fittingsList[i].tooltipItems = this.categoryFacade.getTooltipItemInfo(this.fittingsList[i]);
            break;
          }
          case SetRemoveDefaultReturnCodes.NotAvailable:{
            this.isError = true;
            this.dialogTitle = 'Setting default position';
            this.dialogBody = item.name + ' not available to set Default Position.';
            break;
          }
          case SetRemoveDefaultReturnCodes.NoSystemDef:{
            this.isError = true;
            this.dialogTitle = 'Setting default position';
            this.dialogBody = 'No SystemDef available.';
            break;
          }
          case SetRemoveDefaultReturnCodes.Error: {
            this.isError = true;
            this.dialogTitle = 'Setting default position';
            this.dialogBody = 'Error encountered while setting default position. Please try again.';
            break;
          }
        }
        console.log("Set/remove default: ", result, item.isDefault);
        break;
      }
    }
  }

  handleComplete(e) {
    alert('Completed');
}

  onOkClick(){
    this.isError = false;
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
