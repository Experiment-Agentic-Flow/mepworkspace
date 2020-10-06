import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChange,
  ViewChild,
  ChangeDetectionStrategy,
  OnDestroy
} from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { AuditTrailRecord, RunIncludes } from '@hcworkspace/data-models/estimate-models';
import { NgSelectConfig } from '@ng-select/ng-select';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile, map, take } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { FlatSystemsView, TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';
import { StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access'

@Component({
  selector: 'mep-add-takeoff',
  templateUrl: './add-takeoff.component.html',
  styleUrls: ['./add-takeoff.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddTakeoffComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isRunActive = false;
  @Input() isRunValid = false;
  @Input() busy = false;
  @Input() isDisabled = false;
  @Input() isStartTakeoffAllowed = false;
  @Input() newRunOptions = null;
  @Input() groupedSystems: DataSource = null;
  @Input() systems: FlatSystemsView[] = null;
  @Input() sizes: string[] = null;
  @Input() configureMaterialParts: TakeoffPartView[] = null;
  @Input() selectedSystem: string;
  @Input() selectedItem: string;
  @Input() selectedSize: string;
  @Input() newRun;

  @Output() onStartNewTakeoff = new EventEmitter();
  @Output() onCancelNewTakeoff = new EventEmitter();
  @Output() onEndNewTakeoff = new EventEmitter();
  @Output() onAddNewTakeoffSystemChanged = new EventEmitter();
  @Output() onAddNewTakeoffItemChanged = new EventEmitter();
  @Output() onAddNewTakeoffSizeChanged = new EventEmitter();
  @Output() onAddNewTakeoffQuantityChanged = new EventEmitter();
  @Output() onAddNewTakeoffDrawTypeChanged = new EventEmitter();
  @Output() onCreateCustomItem = new EventEmitter();
  @Output() onCreateNewSize = new EventEmitter();

  lockSystem = true;
  lockItem = false;
  lockSize = false;
  manualEdit = false;
  showNewTakeoffForm = false;
  openSystem = false;
  sizeWarningVisible = false;
  newTakeoff: AuditTrailRecord = {
    takeoffId: '',
    id: '',
    quantity: 0,
    isValid: false,
    systemColor: '',
    systemId: '',
    systemName: '',
    picklistId: '',
    picklistName: '',
    jobItem: false,
    itemId: '',
    flatId: '',
    fittingEntryId: '',
    type: '',
    customItem: false,
    sizeId: '',
    unitPrice: null,
    unitLabor: 0,
    itemName: '',
    materialName: '',
    itemType: '',
    manufacturerName: '',
    userQuantityEdit: false,
    drawingName: '',
    estimateId: '',
    priceTotal: 0,
    laborTotal: 0,
    sortOrder: null,
    version: 0,
    catalog: null,
    catalogueNumber: '',
  };
  sortDate = new Date(1970, 5, 1, 0, 0, 0, 0);
  @ViewChild('addNewTakeoffSystemSelect') addNewTakeoffSystemSelect;
  @ViewChild('tbNewTakeoffQuantity') tbNewTakeoffQuantity;
  @ViewChild('addNewTakeoffItemSelect') addNewTakeoffItemSelect;
  @ViewChild('sizesSelectBoxNewTakeoff') sizesSelectBoxNewTakeoff;
  @ViewChild('sizesSelectBoxNgNewTakeoff') sizesSelectBoxNgNewTakeoff;
  @ViewChild('addNewTakeoffCatalogueNrSelect') addNewTakeoffCatalogueNrSelect;

  isCHLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isUKLicense$: Observable<boolean>;
  showCountLengthColumn$: Observable<boolean>;
  filteredPartsByCatalog: TakeoffPartView[] = null;
  isCatalogListFiltered: Boolean = false;
  hideSystems: boolean;


  countTranslation: string;
  lengthTranslation: string;
  selectedDraw: string = undefined;
  draws: any;

  private alive = true;
  constructor(
    private config: NgSelectConfig,
    private translation: TranslocoService,
    private stateService: StateService,
    public takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade
  ) {
    this.config.notFoundText = translation.translate('ticksheet.notFoundText');
    this.isCHLicense$ = this.stateService.isCHLicense$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.isUKLicense$ = this.stateService.isUkLicense$;
    this.showCountLengthColumn$ = combineLatest([
      this.drawingsFacade.allDrawings$,
      this.stateService.isCountLengthEnabled$
    ]).pipe(
      map(([allDrawings, isCountLengthEnabled]) => {
        return isCountLengthEnabled ? allDrawings.some(drawing => drawing.isDigitalDrawing) : false;
      })
    );
    this.countTranslation = this.translation.translate<string>('ticksheet.grid.count');
    this.lengthTranslation = this.translation.translate<string>('ticksheet.grid.length');
  }

  ngOnInit() {
    this.takeoffFacade.customSizeCreated$.pipe(takeWhile(() => this.alive)).subscribe(customSizeCreated => {
      if (customSizeCreated != null) {
        if (this.newRun != null) {
          this.newTakeoff.sizeId = customSizeCreated.customSize;
          this.takeoffFacade.updateNewRunSize(customSizeCreated.customSize);
        }
      }
    });

    this.draws = this.getDrawSelectOptions('');

    this.stateService.customItem$.pipe(takeWhile(() => this.alive)).subscribe(customItem => {
      if (customItem) {
        this.setSelectedDraw(customItem.type as 'count' | 'length');
      }
    });

    this.stateService.hideSystems$.pipe(take(1)).subscribe(result => {
      this.hideSystems = result;
    });
  }

  getDrawSelectOptions(color: string) {
    const draws: any = {
      count: { text: this.countTranslation, value: 'count', iconClass: 'ticons ticons-circle', color},
      length: { text: this.lengthTranslation, value: 'length', iconClass: 'ticons ticons-close', color}
    };

    return draws;
  }

  setSelectedDraw(type: 'count' | 'length') {
      this.selectedDraw = type;
      this.addNewTakeoffDrawTypeChanged({ key: type });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        if (propName === 'newRun') {
          if (this.newRun && this.newRun.secondaryPayload) {
            this.setSelectedValues(this.newRun.secondaryPayload);

            //When the system is changed so is the color
            // we need to reintialize the draw column ng-select datasource so it's displayed with the appropiate color
            if (
              changes.newRun.previousValue === null ||
              changes.newRun.currentValue.secondaryPayload.systemId !==
                changes.newRun.previousValue.secondaryPayload.systemId
            ) {
              this.draws = this.getDrawSelectOptions(this.newRun.secondaryPayload.systemColor);
            }

            if (this.newRun.secondaryPayload.userQuantityEdit && this.isRunValid) {
              //user updated quantity manually and hit enter
              this.endNewTakeoff();
              this.newTakeoff.quantity = 0;
              this.selectedDraw = null;
              this.newTakeoff.type = '';
              this.tbNewTakeoffQuantity.value = 0;
            }
          } else if (!this.newRun) {
            //newRun was cancelled outside of add takeoff
            this.resetNewTakeoff();
          }
        }
      }
    }
  }

  setSelectedValues(newRun) {
    const newObject = { ...newRun }; //create a new object so we dont mutate state
    this.newTakeoff.flatId = newObject.flatId;
    this.newTakeoff.itemId = newObject.itemId;
    this.newTakeoff.sizeId = newObject.sizeId;
    this.newTakeoff.catalog = newObject.catalog;
    this.newTakeoff.catalogueNumber = newObject.catalogueNumber;
    this.newTakeoff.systemColor = newObject.systemColor;
    this.isCatalogListFiltered = false;

    if ((this.newTakeoff.flatId && !this.newTakeoff.itemId) || (!this.newTakeoff.itemId && this.hideSystems)) {
      this.openSystem = false;
      if (this.addNewTakeoffItemSelect) {
        setTimeout(
          (() => {
            this.addNewTakeoffItemSelect.focus();
            this.addNewTakeoffItemSelect.open();
          }).bind(this),
          250
        );
      }
      //this.addNewTakeoffItemSelect.focus();
    } else if (this.newTakeoff.itemId && !this.newTakeoff.sizeId) {
      setTimeout(
        (() => {
          this.sizesSelectBoxNgNewTakeoff.open();
        }).bind(this),
        250
      );
      //}
    } else if (
      this.newTakeoff.itemId &&
      this.newTakeoff.sizeId &&
      this.newTakeoff.quantity === 0 &&
      this.newRun.secondaryPayload.quantity === 0
    ) {
      if (this.tbNewTakeoffQuantity) {
        setTimeout(
          (() => {
            if (this.tbNewTakeoffQuantity) {
              this.tbNewTakeoffQuantity.instance.focus();
            }
          }).bind(this),
          250
        );
      }
    } else if (!this.newTakeoff.flatId) {
      if (this.addNewTakeoffSystemSelect) {
        setTimeout(
          (() => {
            if (this.addNewTakeoffSystemSelect) {
              this.addNewTakeoffSystemSelect.instance.focus();
              this.addNewTakeoffSystemSelect.instance.open();
            }
          }).bind(this),
          250
        );
      }
    }
  }

  adjustSystemWidth(e) {
    e.component._popup.option('width', 300);
  }

  //ADD NEW TAKEOFF NEW WORKFLOW METHODS
  //Start takeoff emits event to fire

  startNewTakeoff() {
    this.showNewTakeoffForm = true;
    this.onStartNewTakeoff.emit();
  }

  endNewTakeoff() {
    this.selectedDraw = null;
    this.newTakeoff.type = '';

    const includes: RunIncludes = {
      drawingId: '',
      system: this.lockSystem,
      item: this.lockItem,
      size: this.lockSize
    };
    this.onEndNewTakeoff.emit(includes);
  }

  displaySizeWarning() {
    if (this.newTakeoff.itemId !== null && this.newTakeoff.itemId !== '' && !this.newTakeoff.sizeId) {
      this.sizeWarningVisible = true;
      setTimeout(() => {
        this.sizesSelectBoxNgNewTakeoff.focus();
      });
      return true;
    }
    return false;
  }

  cancelNewTakeoff() {
    if (!this.displaySizeWarning()) {
      this.sizeWarningVisible = false;
      this.resetNewTakeoff();
      this.onCancelNewTakeoff.emit();
    }
  }

  private resetNewTakeoff() {
    this.newTakeoff.takeoffId = '';
    this.newTakeoff.id = '';
    this.newTakeoff.quantity = 0;
    this.newTakeoff.isValid = false;
    this.newTakeoff.systemColor = '';
    this.newTakeoff.systemId = '';
    this.newTakeoff.systemName = '';
    this.newTakeoff.picklistId = '';
    this.newTakeoff.picklistName = '';
    this.newTakeoff.jobItem = false;
    this.newTakeoff.itemId = '';
    this.newTakeoff.flatId = '';
    this.newTakeoff.fittingEntryId = '';
    this.newTakeoff.type = '';
    this.newTakeoff.customItem = false;
    this.newTakeoff.sizeId = '';
    this.newTakeoff.unitPrice = null;
    this.newTakeoff.unitLabor = 0;
    this.newTakeoff.itemName = '';
    this.newTakeoff.materialName = '';
    this.newTakeoff.itemType = '';
    this.newTakeoff.manufacturerName = '';
    this.newTakeoff.userQuantityEdit = false;
    this.newTakeoff.drawingName = '';
    this.newTakeoff.estimateId = '';
    this.newTakeoff.priceTotal = 0;
    this.newTakeoff.laborTotal = 0;
    this.newTakeoff.sortOrder = null;
    this.newTakeoff.version = 0;
    this.newTakeoff.catalog = null;
    this.newTakeoff.catalogueNumber = '';
    this.showNewTakeoffForm = false;
    this.openSystem = false;
    this.selectedDraw = null;
  }

  addNewTakeoffSystemChanged(event) {
    if (event && event.value) {
      this.onAddNewTakeoffSystemChanged.emit(event.value);
    }
  }

  addNewTakeoffItemChanged(event) {
    if (event) {
      this.sizeWarningVisible = false;
      this.setSelectedDraw(event.type);

      this.onAddNewTakeoffItemChanged.emit(event);
    }
  }

  addNewTakeoffItemClose(event) {
    this.displaySizeWarning();
  }

  addNewTakeoffItemKeydown(event) {
    this.sizeWarningVisible = false;
  }

  addNewTakeoffSizeChanged(event) {
    if (event && event.value) {
      this.sizeWarningVisible = false;
      this.onAddNewTakeoffSizeChanged.emit(event);
    } else {
      this.sizeWarningVisible = false;
      this.onAddNewTakeoffSizeChanged.emit({ value: event }); // ng-select emits only the change value
    }
    this.tbNewTakeoffQuantity.instance.focus();
  }

  addNewTakeoffQuantityChanged(event) {
    this.onAddNewTakeoffQuantityChanged.emit(event ? event.value : 0);
  }

  addNewTakeoffDrawTypeChanged(event) {
    const valueEmit = event ? event.key : 'count';
    this.newTakeoff.type = valueEmit;
    this.onAddNewTakeoffDrawTypeChanged.emit(valueEmit);
  }

  quantityEnter(event) {
    this.endNewTakeoff();
  }

  itemCustomSearch(searchTerm, itemData) {
    return (
      itemData.itemName.toLowerCase().indexOf(searchTerm.toLowerCase()) >= 0 ||
      itemData.product.toLowerCase().indexOf(searchTerm.toLowerCase()) >= 0
    );
  }

  itemSearchEnterClick() {
    if (document.getElementsByClassName('ng-option-marked').length === 0) {
      const createItemDiv = document.getElementById('createNewItemDivNewTakeoff');
      if (createItemDiv) {
        createItemDiv.click();
      }
    }
  }

  catalogSearchEnterClick() {
    if (document.getElementsByClassName('ng-option-marked').length === 0) {
      const createItemDiv = document.getElementById('createNewItemByCatalog');
      if (createItemDiv) {
        createItemDiv.click();
      }
    }
  }

  createCustomItem(itemName: string, picklistId: string) {
    this.onCreateCustomItem.emit({ itemName: itemName, picklistId: picklistId });
  }

  createNewSize() {
    this.onCreateNewSize.emit();
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

  /**
   * filter materialParts with null CatalogNumber to not show an empty option in the dropdown
   * CatalogueNumber is null for custom items
   */
  filterMaterialPartsForCatalogNr(materialParts: TakeoffPartView[]) {
    this.filteredPartsByCatalog = materialParts;
    if (materialParts && materialParts.length > 0) {
      this.filteredPartsByCatalog = materialParts.filter(item => item.catalogueNumber && item.catalogueNumber.trim());
      this.isCatalogListFiltered = true;
    }
  }

  disableDrawSelection() {
    return (!this.newTakeoff.itemId || !this.newRun?.secondaryPayload?.itemId) || (this.newTakeoff.quantity > 0 || this.newRun?.secondaryPayload?.quantity > 0);
  }
}
