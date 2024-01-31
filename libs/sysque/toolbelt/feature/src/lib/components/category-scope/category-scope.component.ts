import { Component, ElementRef, EventEmitter, HostListener, Inject, Input, Output, QueryList, ViewChild, ViewChildren, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { DxContextMenuComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { CATEGORY_SCOPE_FACADE_TOKEN, ICategoryScopeFacade } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';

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
  defaultItems: any;
  isSelectBoxVisible = false;
  isMenuUpdated = false;
  isLoading = false;
  isError = false;
  loadingMessage = '';
  alertType: string;
  alertMessage: string;
  showClose = false;

  constructor(@Inject(CATEGORY_SCOPE_FACADE_TOKEN) private categoryFacade: ICategoryScopeFacade) {}

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  @ViewChild(DxSelectBoxComponent) dxSelectBox: DxSelectBoxComponent;
  @ViewChild('selectBoxContainer', { read: ElementRef }) selectBoxContainer: ElementRef;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu.visible) {
        contextMenu.visible = false;
        this.isMenuUpdated = false;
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

  updateMenuItems(item){
    if(!this.isMenuUpdated){
      this.defaultItems = this.categoryFacade.menuItemsUpdate(item, this.defaultCategory);
    }
    this.isMenuUpdated = true;
  }

  onContextMenuShowing(event) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

  onContextMenuItemClick($event, item: Item) {
    switch ($event.itemData.text) {
      case 'Download Latest Fitting': {
        this.isLoading = true;
        this.loadingMessage = item.description;
        this.showClose = false;
        this.alertType = AlertType.Info;
        this.alertMessage = "<strong>Downloading</strong>" + "  " + item.description;
        this.isError = this.categoryFacade.downloadFitting(item.id);
        if(!this.isError){
          this.onCategoryChanged({ value: this.defaultCategory });
          setTimeout(() => {
            this.isLoading = false;
          }, 3000);
        }else{
          this.isLoading = false;
        }
        
        break;
      }
    }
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
