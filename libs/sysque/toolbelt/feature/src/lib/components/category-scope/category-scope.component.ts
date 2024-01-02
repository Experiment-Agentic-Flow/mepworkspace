import { Component, EventEmitter, HostListener, Input, Output, QueryList, ViewChildren } from '@angular/core';
import { Observable } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { DxContextMenuComponent } from 'devextreme-angular';
import { tr } from 'date-fns/locale';

@Component({
  selector: 'hcworkspace-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList: Item[];
  @Input() manageMode: boolean;
  @Output() categoryChanged: EventEmitter<any> = new EventEmitter<any>();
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
  defaultItems: any = [
    { text: 'Set As Default' },
    { text: 'Download Latest Fitting' },
    { text: 'Take Off', items: this.takeOffItems },
    { text: 'Disable' },
    { text: 'Copy' },
    { text: 'Edit' },
    { text: 'Delete' }
  ];

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu.visible) {
        contextMenu.visible = false;
      }
    });

    this.fittingsList.forEach((fitting) => {
      fitting.tooltipVisible = false;
    });
  }

  onContextMenuShowing(event) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

  onCategoryChanged(e: any) {
    this.categoryChanged.emit(e);
  }

  itemClick(e:any){
    console.log(e.itemData.text);
  }

  tooltipMouseEnter(i: number) {
    for (let index = 0; index < this.fittingsList.length; index++) {
      index === i ? this.fittingsList[index].tooltipVisible = true :
        this.fittingsList[index].tooltipVisible = false;
    }
  }

  tooltipMouseLeave(e: any, i: number) {
    for (let index = 0; index < this.fittingsList.length; index++) {
      if (e.relatedTarget.classList.contains('dx-popover-arrow') && index === i) {
        this.fittingsList[i].tooltipVisible = true;
      }
      else {
        this.fittingsList[index].tooltipVisible = false;
      }
    }
  }
}
