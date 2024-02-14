import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Inject, Input, NgZone, Output, QueryList, ViewChild, ViewChildren, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { DxContextMenuComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { CATEGORY_SCOPE_FACADE_TOKEN, ICategoryScopeFacade } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';

@Component({
  selector: 'sysque-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent implements AfterViewInit {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() manageMode: boolean;
  @Output() categoryChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() defaultCategory: string;
  @Input() fittingsList: Item[];
  @Input() selectedSystem: any;
  @Input() key: string;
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
  dockedState = new SysqueElectricalState();
  targetWidth: number = window.innerWidth - 300;
  targetHeight: number;
  imageContainerWidth:number;
  // this one can be any, 
  // because will be used in the clearTimeout-browser-function 
  tooltipTimeout: any; 
  constructor(@Inject(CATEGORY_SCOPE_FACADE_TOKEN) private categoryFacade: ICategoryScopeFacade, private zone: NgZone) {}
  ngAfterViewInit(): void {
    this.adjustChildWidth();

  }

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  @ViewChild(DxSelectBoxComponent) dxSelectBox: DxSelectBoxComponent;
  @ViewChild('selectBoxContainer', { read: ElementRef }) selectBoxContainer: ElementRef;
  @ViewChild('categoryContainer') categoryContainer: ElementRef;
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

  onContextMenuItemClick($event, item: Item, i: number) {
    switch ($event.itemData.text) {
      case 'Download Latest Fitting': {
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
              }
              this.isLoading = false;
            }
          });
        }, 1500);
        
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
    for (let index = 0; index < this.fittingsList.length; index++) {
      if(index !== i){
        this.fittingsList[index].tooltipVisible = false;
      }
      else{
        // Cancel any existing timeout to prevent 
        // multiple tooltips from being scheduled
        if (this.tooltipTimeout) {
          clearTimeout(this.tooltipTimeout);
        }
        this.tooltipTimeout = setTimeout(() => {
          this.fittingsList[i].tooltipVisible = true;
        }, 600);
      }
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

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    // Handle the resize event here
    console.log('Window resized to:', event.target.innerWidth, 'x', event.target.innerHeight);

    this.targetWidth =  event.target.innerWidth - 300;
    console.log('Window real resized to :' , this.targetWidth, this.targetHeight);

    this.adjustChildWidth();


  }

  private adjustChildWidth() {
    // Calculate the child width based on the parent div's current width
    // This example sets the child width to be 50% of the parent, but adjust as needed
    this.imageContainerWidth = this.categoryContainer.nativeElement.offsetWidth * 0.5;
  }


  getWidth(){
    if(this.manageMode){
      return '480';
    }
    if(this.addFittingMode){
      return '410';
    }
    else{
      return this.targetWidth
    }
  }

  getTooltipItemInfo(fittingItem: Item): TooltipItem[] {
    let tooltipItems = [
      { header: 'FittingType', value: fittingItem.fittingType , valueAsArray:[]},
      { header: 'Angle', value: fittingItem.angle , valueAsArray:[]},
      { header: 'Connectors', value: fittingItem.connectors , valueAsArray:[]},
      { header: 'Position', value: fittingItem.displayPosition, valueAsArray:[] },
      { header: 'Manufacturer', value: fittingItem.manufacturer , valueAsArray:[]},
      { header: 'Sizes', value: fittingItem.sizeRange, valueAsArray:[] },
      { header: 'Shape', value: fittingItem.shape , valueAsArray:[]},
      { header: 'Length', value: fittingItem.lengthTooltip , valueAsArray:[]},
      { header: 'Service Type', value: fittingItem.serviceType, valueAsArray:[]},
      { header: 'Service Color', value: fittingItem.serviceColor , valueAsArray:[]},
      { header: 'Lead Length', value: fittingItem.leadLength , valueAsArray:[]},
      { header: 'Bend Radius', value: fittingItem.bendRadius , valueAsArray:[]}
    ];
    return tooltipItems = tooltipItems.filter(x => x.value !== '' && x.value !== null && x.value !== undefined);
}


addFittingClickedNotification() {
 // this.localStorageService.updateStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, value);
  //this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE,  this.dockedState);
}
}
