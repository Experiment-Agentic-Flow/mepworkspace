import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  HostListener,
  Input,
  OnDestroy,
  OnChanges,
  SimpleChange,
  ChangeDetectorRef,
  ChangeDetectionStrategy
} from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { takeWhile, map, withLatestFrom, switchMap, take } from 'rxjs/operators';
import { combineLatest, Observable, of } from 'rxjs';
import {
  EstimatesFacade,
  TakeoffPartView,
  PicklistsFacade,
  FlatSystemsView,
  AuditTrailRecord,
  CreateJobItemModel,
  CustomSizeData,
  TakeoffFacade,
  LicenseFacade,
  RunIncludes,
  Catalog
} from '@hcworkspace/persist';
import { ContentDataService, LuckinsFittingViewModel, ContentDataFacade, DataFilter } from '@hcworkspace/content-data';

import { NewJobItemViewModel, CustomSizeViewModel } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { Scale, DrawingsFacade } from '@hcworkspace/drawings';
import { HotkeysService, Hotkey } from 'angular2-hotkeys';
import { watch } from 'rxjs-watcher';

// Jquery import to call $ selector for DevExtreme hack
import * as $ from 'jquery';
import { CanvasCommand, CanvasCommandRequest, COMMAND } from '@hcworkspace/canvas';
import { Guid } from 'guid-typescript';
import { PricingViewModel } from 'libs/persist/src/lib/item/models/pricingview-model';
import { TranslocoDecimalPipe } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-takeoff-ticksheet',
  templateUrl: './takeoff-ticksheet.component.html',
  styleUrls: ['./takeoff-ticksheet.component.scss'],
  providers: [TranslocoDecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TakeoffTicksheetComponent implements OnInit, OnChanges, OnDestroy {
  @Input() enableOST = false;
  @Input() activeAuditTrail: AuditTrailRecord[];
  @Input() activeCommand: CanvasCommand;
  @Input() currencySymbol$: Observable<string>;
  @Input() activeRun: any;
  @Input() activeDrawing: any; //pre-existing condition
  @Input() showInstructions: boolean;
  @Input() calculatedScale: Scale;
  @Input() showTakeoffInstructions: boolean;
  @Input() showScaleInstructions: boolean;
  @Output() takeoffTicksheetCanvasEvent = new EventEmitter<CanvasCommandRequest>();
  @Output() takeoffTicksheetDataEvent = new EventEmitter();
  @Output() scaleChangedEvent = new EventEmitter<Scale>();
  @Output() calibrateScaleEvent = new EventEmitter<any>();
  @Output() cancelCalibrateScaleEvent = new EventEmitter<any>();
  @Output() calibrateKnownLengthChangedEvent = new EventEmitter<any>();
  @Output() drawingSelectedEvent = new EventEmitter<any>();
  @Output() loadingEvent = new EventEmitter<any>();
  @Output() currentlyEditingTicksheet = new EventEmitter<boolean>();
  items: TakeoffPartView[];
  systems: FlatSystemsView[];
  groupedSystems: any;
  isGridClicked = false;
  addRowInit = false;
  isEditing = false;
  editIndex = -1;
  drawMode = true; //default to draw takeoff mode
  selectedEstimates$ = this.estimatesService.selectedEstimates$;
  configureMaterialParts$ = this.picklistFacade.allPicklistParts$;
  sizes$ = this.picklistFacade.allItemSizes$;
  private alive = true;
  addCustomSizeVisible = false;
  isSearchVisible$: Observable<boolean>;
  currentKey = -1;
  createJobItemVisible$: Observable<boolean>;
  createJobItem: NewJobItemViewModel;
  customSizeItem: CustomSizeViewModel;
  newCustomSizeItem: CustomSizeViewModel;

  selectedPicklist$ = this.picklistFacade.takeoffPicklist$;
  selectedPicklistId = null;
  selectedItem$ = this.picklistFacade.selectedTakeoffItem$;
  selectedSize$ = this.picklistFacade.selectedItemSize$;
  isGettingPricing$ = this.picklistFacade.isGettingPricing$;
  isLoadingParts = false;
  isGettingPricing = false;
  newRun$ = this.takeoffFacade.newRun$;

  appendExistingTakeoff = true;
  initNewRun = false;
  newRunInfo = null;
  noDataText = '';
  runPending = false;
  pendingRunTakeoffId = null;
  pendingRunId = null;
  pendingRunRowIdx = null;
  userQuantityEdit = false;

  //devnote: historical sortDate used to persist the ticksheet grid row to the topmost row during takeoff
  //only when saved to the database will it sort to the bottom of the grid: FIFO, first in, last out.
  //returns Thu Jan 01 1970 00:00:00 GMT-0700 (Mountain Standard Time)
  //ref: https://www.w3schools.com/jsref/tryit.asp?filename=tryjsref_date_obj
  sortDate = new Date(1970, 5, 1, 0, 0, 0, 0);
  sortOrder = 'desc';
  @ViewChild('ticksheetGridView', { static: true }) tickSheetDataGrid;
  @ViewChild('tbQuantity', { static: true }) tbQuantity;
  @ViewChild('groupedSystemsSelectBox', { static: true }) groupedSystemsSelectBox;
  @ViewChild('groupedItemsSelectBox', { static: true }) groupedItemsSelectBox;
  @ViewChild('sizesSelectBox', { static: true }) sizesSelectBox;

  isManageDrawingsAllowed$: Observable<boolean>;
  isStartTakeoffAllowed$: Observable<boolean>;
  takeoffSaving$ = this.takeoffFacade.takeoffSaving$;
  takeoffLoaded$ = this.takeoffFacade.loaded$;
  activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  ticksheetCollapsed$ = this.takeoffFacade.isTicksheetCollapsed$;
  runActive$ = this.takeoffFacade.runActive$;
  runValid$ = this.takeoffFacade.runValid$;

  sizeLov = [
    '1/4',
    '3/8',
    '1/2',
    '3/4',
    '1',
    '1-1/4',
    '1-1/2',
    '2',
    '2-1/4',
    '2-1/2',
    '3',
    '3-1/4',
    '3-1/2',
    '4',
    '4-1/4',
    '4-1/2',
    '5',
    '6',
    '7',
    '8',
    '9',
    '10',
    '11',
    '12'
  ];
  autoAssignedSize: string;
  currentSizeOnEdit = null;
  currentRowIndexOnEdit = 0;
  showUploadDrawing$: Observable<boolean>;
  searchItemStatus: boolean = false;
  isUKLicense = false;
  currentTarget = null;
  featureFlagData$ = this.licenseFacade.featureFlagData$;

  constructor(
    private estimatesService: EstimatesFacade,
    public contentDataService: ContentDataService,
    private contentDataFacade: ContentDataFacade,
    private logsFacade: LogsFacade,
    public picklistFacade: PicklistsFacade,
    private drawingsFacade: DrawingsFacade,
    public takeoffFacade: TakeoffFacade,
    private hotkeysService: HotkeysService,
    private ref: ChangeDetectorRef,
    private translocoDecimalPipe: TranslocoDecimalPipe,
    private licenseFacade: LicenseFacade
  ) {}

  ngOnInit() {
    //devnote: these are our flattened systems for the ticksheet
    this.onLoadSystemPicklists();
    this.loadPicklistParts();
    this.onloadPicklistParts();
    this.onloadPriceAndLabor();
    this.spyCustomItemAvailable();
    this.spySearchPopupVisible();

    this.isManageDrawingsAllowed$ = this.drawingsFacade.allDrawings$.pipe(
      map(drawings => !this.enableOST && !drawings.some(d => d.isDigitalDrawing))
    );
    this.isStartTakeoffAllowed$ = combineLatest([
      this.drawingsFacade.activeDrawingScale$,
      this.drawingsFacade.isDigitalDrawing$
    ]).pipe(
      map(([scale, isDigitalDrawing]) => {
        return (isDigitalDrawing && !!scale) || !isDigitalDrawing;
      })
    );

    //devnote: fetch the autoAssignedSize which sees if size on previous row
    //exists in the new item's array
    this.picklistFacade.autoAssignedSize$
      .pipe(
        watch('autoAssignSize', 5000),
        takeWhile(() => this.alive)
      )
      .subscribe(x => {
        if (x) {
          this.autoAssignedSize = x;
        }
      });

    if (this.enableOST) {
      this.monitorTicksheetCollapse();
    }

    //devnote: this could probably be a straight boolean per
    //activeAuditTrail input var is streaming in from smart container
    // if the user is doing on screen takeoff always show the upload drawings.  if the user has
    // chosen to do drawing-less takeoff show upload drawing ONLY if they have not done any takeoff
    this.showUploadDrawing$ = this.takeoffFacade.auditTrail$.pipe(
      takeWhile(() => this.alive),
      watch('showUploadDrawing', 500),
      switchMap(auditTrail => {
        if (this.enableOST) {
          return of(true);
        }
        if (auditTrail && auditTrail.length > 0) {
          return of(false);
        }
        return of(true);
      })
    );

    this.bindHotkeys();

    this.createJobItemVisible$ = this.contentDataService.jobItemStatus$;

    this.contentDataService.fittingId$.pipe(takeWhile(() => this.alive)).subscribe(id => {
      if (id != null && id != undefined) {
        this.picklistFacade.createNewBDItem(id);
        this.contentDataService.setSearchItemStatus(false);
      }
    });

    this.contentDataService.tsiItemCode$
      .pipe(
        takeWhile(() => this.alive),
        switchMap(id => {
          if (!(id == null)) {
            return this.contentDataService.getItemDetails(id);
          }
          return of(null);
        })
      )
      .subscribe((luckinsFitting: LuckinsFittingViewModel) => {
        if (!(luckinsFitting == null)) {
          const customItem: CreateJobItemModel = <any>{
            itemName: luckinsFitting.basicDetails.shortDescription,
            size: luckinsFitting.sizesString[0],
            shortDescription: luckinsFitting.sizes[0] != null ? luckinsFitting.sizes[0].calculatedPriceUnit : undefined,
            laborHours: undefined,
            unitPrice: undefined,
            fittingEntryId: luckinsFitting != null ? luckinsFitting.tsiItemCode : null
          };
          this.picklistFacade.createNewJobItem(customItem);
        }
        this.contentDataService.setSearchItemStatus(false);
      });

    this.licenseFacade.isUkLicenseFlag$
      .pipe(takeWhile(() => this.alive))
      .subscribe(result => (this.isUKLicense = result));

    this.contentDataFacade.takeOffItemPrice$.pipe(takeWhile(() => this.alive)).subscribe(result => {
      if (result != null) {
        //get price result and map LuckinsPriceVM to PricingVM
        this.picklistFacade.selectedItemSizeLoaded(<PricingViewModel>{
          fittingId: result.tsiItemCode,
          price: result.price,
          labor: result.labor,
          itemSize: result.itemSize,
          key: 0 // row index is always 0 (the first item from take-off list)
        });
      }
    });

    this.picklistFacade.isGettingPricing$
      .pipe(takeWhile(() => this.alive))
      .subscribe(result => {
        this.isGettingPricing = result;
      });

    this.picklistFacade.takeoffPicklistId$
      .pipe(takeWhile(() => this.alive))
      .subscribe(result => (this.selectedPicklistId = result));

    this.picklistFacade.loadedPicklistParts$
      .pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.picklistFacade.allPicklistParts$)
      )
      .subscribe(([isLoaded, parts]) => {
        if(isLoaded){
          this.isLoadingParts = false;
        }
        if (this.currentTarget !== null && isLoaded && parts.findIndex(x => x.fittingEntryId === this.currentTarget) !== -1) {
          this.picklistFacade.selectTakeoffItem(this.currentTarget);
        }
      });
  }

  bindHotkeys() {
    this.hotkeysService.add(
      new Hotkey(
        'esc',
        (event: KeyboardEvent, combo: string): ExtendedKeyboardEvent => {
          const e: ExtendedKeyboardEvent = event;
          e.returnValue = false; // Prevent bubbling
          this.cancelEdit(e);
          return e;
        },
        undefined,
        'cancel run'
      )
    );
  }

  monitorTicksheetCollapse() {
    this.takeoffFacade.isTicksheetCollapsed$
      .pipe(
        watch('monitorTickSheetCollapse', 5000),
        takeWhile(() => this.alive)
      )
      .subscribe(isTicksheetCollapsed => {
        if (isTicksheetCollapsed) {
          //  this.tickSheetDataGrid.showColumnHeaders = false;
          this.tickSheetDataGrid.height = 44;
          if (this.tickSheetDataGrid.scrolling) {
            this.tickSheetDataGrid.scrolling.showScrollbar = 'never';
            this.tickSheetDataGrid.scrolling.useNative = false;
          }

          // Scroll to editing row (needed timeout for DevExtreme)
          setTimeout(() => {
            if ($('.dx-edit-row').length > 0) {
              $('.dx-scrollable-container').scrollTop($('.dx-edit-row').position().top || 0);
            }
          }, 400);
        } else {
          this.tickSheetDataGrid.height = '100%';
          // this.tickSheetDataGrid.showColumnHeaders = true;
          if (this.tickSheetDataGrid.scrolling) {
            this.tickSheetDataGrid.scrolling.useNative = true;
            this.tickSheetDataGrid.scrolling.showScrollbar = 'onHover';
          }
        }
      });
  }

  onDrawingSelected(event: any) {
    this.drawingSelectedEvent.emit(event);
  }

  ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        const changedProp = changes[propName];
        if (propName === 'activeCommand') {
          if (!changedProp.currentValue) {
            this.isEditing = false;
            this.currentlyEditingTicksheet.emit(false);
            this.editIndex = -1;
            this.clearPendingRunValues();
          } else if (changedProp.currentValue.command === 'changeTool') {
            //this.isEditing = true;
            // this.currentlyEditingTicksheet.emit(true);
          } else if (
            changedProp.currentValue.command === 'cancelRun' &&
            changedProp.currentValue.command === 'endRun'
          ) {
            this.isEditing = false;
            this.currentlyEditingTicksheet.emit(false);
            this.editIndex = -1;
            this.clearPendingRunValues();
          }
        }
      }
    }
  }

  onSearchChanged(e) {
    this.tickSheetDataGrid.instance.searchByText(e.value);
  }

  addNewCreateCustomItem(customItemInfo) {
    this.createCustomItem(
      customItemInfo.itemName,
      customItemInfo.picklistId ? customItemInfo.picklistId : this.selectedPicklistId
    );
  }

  createCustomItem(itemName: string, picklistId: string) {
    this.createJobItem = new NewJobItemViewModel();
    this.createJobItem.itemName = itemName;
    this.createJobItem.picklistId = picklistId;

    this.contentDataService.searchItemProvided(itemName);
    this.contentDataService.setSearchItemStatus(true);

    this.isSearchVisible$ = this.contentDataService.searchItemStatus$;

    if (itemName && itemName.length > 0) {
      this.contentDataService.setIsSearchingStatus(true);
      this.contentDataService.showGridSpinner(true);
      // Set off search
      const catalogBody: DataFilter = {
        searchWords: itemName,
        unitsOriginID: null,
        manufacturerID: null
      };
      this.contentDataFacade.loadAll(catalogBody);
    } else {
      this.contentDataService.setIsSearchingStatus(false);
      this.contentDataService.setNoDataGridText("Use keywords to search TruEst's item database");
    }
  }

  loadPicklistParts() {
    this.picklistFacade.takeoffPicklistId$.pipe(takeWhile(() => this.alive)).subscribe(id => {
      if (id) {
        this.picklistFacade.loadPickListParts();
      }
    });
  }

  onloadPicklistParts() {
    this.picklistFacade.allPicklistParts$.pipe(takeWhile(() => this.alive)).subscribe(parts => {
      this.items = parts;
    });
  }

  spyCustomItemAvailable() {
    this.picklistFacade.customItem$
      .pipe(
        watch('Custom Item Available', 500),
        takeWhile(() => this.alive)
      )
      .subscribe(customItem => {
        if (customItem) {
          this.addNewTakeoffItemChanged({
            type: customItem.type,
            fittingEntryId: customItem.fittingEntryId,
            itemId: customItem.fittingEntryId,
            customItem: customItem.catalog === Catalog.Custom ? true : false,
            catalog: customItem.catalog
          });
          // this.tickSheetDataGrid.instance.cellValue(0, 'type', customItem.type);
          // this.tickSheetDataGrid.instance.cellValue(0, 'fittingEntryId', customItem.fittingEntryId);
          // this.tickSheetDataGrid.instance.cellValue(0, 'itemId', customItem.fittingEntryId);
          // this.tickSheetDataGrid.instance.cellValue(0, 'customItem', true);
          // this.picklistFacade.selectTakeoffItem(customItem.fittingEntryId);
          // this.tickSheetDataGrid.instance.cellValue(0, 'type', customItem.type);
          // this.tickSheetDataGrid.instance.cellValue(0, 'fittingEntryId', customItem.fittingEntryId);
          // this.tickSheetDataGrid.instance.cellValue(0, 'itemId', customItem.fittingEntryId);
          // this.tickSheetDataGrid.instance.cellValue(0, 'catalog', customItem.catalog);

          // if(customItem.catalog == Catalog.Custom) {
          //   this.tickSheetDataGrid.instance.cellValue(0, 'customItem', true);
          // } else {
          //   this.tickSheetDataGrid.instance.cellValue(0, 'customItem', false);
          // }
          //   this.picklistFacade.selectTakeoffItem(customItem.fittingEntryId);
        }
      });
  }

  spySearchPopupVisible() {
    this.contentDataService.searchItemStatus$
      .pipe(
        watch('Search Item Popup Visible', 500),
        takeWhile(() => this.alive)
      )
      .subscribe(searchPopupVisible => {
        this.searchItemStatus = searchPopupVisible;
      });
  }

  onloadPriceAndLabor() {
    this.picklistFacade.takeoffItemPricing$.pipe(takeWhile(() => this.alive)).subscribe(pricing => {
      if (pricing) {
        this.updateNewRunPriceAndLabor(pricing.price, pricing.labor);

        // this.cancelRun();
        //this.tickSheetDataGrid.instance.cellValue(pricing.key, 'unitPrice', pricing.price);
        //this.tickSheetDataGrid.instance.cellValue(pricing.key, 'unitLabor', pricing.labor);
        // if (this.initNewRun) {
        //   this.initNewRun = false;
        //   this.runPending = true;
        //   this.pendingRunTakeoffId = this.newRunInfo.data.takeoffId;
        //   this.pendingRunId = this.newRunInfo.data.id;
        //   this.pendingRunRowIdx = this.newRunInfo.row.rowIndex;
        //   this.startRun(this.newRunInfo);
        //   this.newRunInfo = null;
        //   this.loadingEvent.emit(false);
        // }
      }
    });
  }

  onLoadSystemPicklists() {
    this.picklistFacade.allFlatSystems$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.systems = data;
      this.groupedSystems = new DataSource({
        store: this.systems,
        group: 'systemName'
      });
      this.logsFacade.saveLog('Ticksheet systems loaded', 'success');
    });
  }

  @HostListener('document:click', ['$event'])
  onCLick() {
    if (
      !this.isGridClicked &&
      this.isEditing &&
      !this.activeCommand &&
      (!this.addCustomSizeVisible && !this.searchItemStatus)
    ) {
      this.cancelEdit({ cancelBubble: false });
    } else {
      this.isGridClicked = false;
    }
  }

  @HostListener('click', ['$event'])
  clickInside(event) {
    this.isGridClicked = true;
    event.stopPropagation();
  }

  onEditingStart(e) {
    this.currentTarget = null;
    this.isLoadingParts = false;
    if (!this.pendingRunId && this.editIndex === -1) {
      this.editIndex = e.component.getRowIndexByKey(e.key);
    }

    if (!this.canEdit(e)) {
      e.cancel = true;
      e.isEditing = false;

      this.currentlyEditingTicksheet.emit(false);
    } else {
      //this.editIndex = e.component.getRowIndexByKey(e.key);
      this.currentlyEditingTicksheet.emit(true);
      this.isLoadingParts = this.selectedPicklistId === e.data.picklistId ? false : true;
      this.picklistFacade.selectTakeoffPicklist(e.data.picklistId);
      this.currentTarget = e.data.itemId;

      // this.picklistFacade.loadedPicklistParts$
      //   .pipe(
      //     takeWhile(() => this.alive),
      //     withLatestFrom(this.picklistFacade.allPicklistParts$)
      //   )
      //   .subscribe(([isLoaded, parts]) => {
      //     if (isLoaded && parts.findIndex(x => x.fittingEntryId === target) !== -1) {
      //       this.picklistFacade.selectTakeoffItem(target);
      //     }
      //   });
    }
  }

  canEdit(e) {
    let newIndex = e.component.getRowIndexByKey(e.key);
    if (this.pendingRunId && this.pendingRunId !== e.key) {
      return false;
    }
    if (this.editIndex !== -1 && this.editIndex !== newIndex) {
      return false;
    }
    return true;
  }

  onSysSelContentReady(e, sys) {
    if (sys.data.quantity > 0) {
      e.component.disabled = true;
    }
  }

  setDrawMode(drawMode) {
    this.drawMode = drawMode;
    if (!drawMode) {
      this.tickSheetDataGrid.instance.focus(this.tickSheetDataGrid.instance.getCellElement(this.editIndex, 3));
      window.setTimeout(() => {
        this.tbQuantity.instance.focus();
      }, 200);
    }
  }

  //TODO This will go away once new workflow is complete
  //REMOVE ALL onInitNewRow
  onInitNewRow(event) {
    event.data.id = Guid.create().toString();
    event.data.takeoffId = Guid.create().toString();
    event.data.version = 1;
    this.addRowInit = true;
    event.data.quantity = 0;
    event.data.sortOrder = this.sortDate;
    //to save keystrokes/speed of ticksheet, we're settting values in the next row to
    //previous row

    if (this.activeAuditTrail.length > 0) {
      //devnote: copy values from last row taken off which will always be
      //the last record in the list
      const activeAuditTrialLength = this.activeAuditTrail.length - 1;
      event.data.systemColor = this.activeAuditTrail[activeAuditTrialLength].systemColor;
      event.data.systemId = this.activeAuditTrail[activeAuditTrialLength].systemId;
      event.data.systemName = this.activeAuditTrail[activeAuditTrialLength].systemName;
      event.data.picklistId = this.activeAuditTrail[activeAuditTrialLength].picklistId;
      event.data.flatId = this.activeAuditTrail[activeAuditTrialLength].flatId; //is concatenation of this.activeAuditTrail[activeAuditTrialLength].picklistId + '|' + this.activeAuditTrail[activeAuditTrialLength].systemId;
      event.data.jobItem = this.activeAuditTrail[activeAuditTrialLength].jobItem;
      event.data.type = null; //will set this accordingly in takeoffItemChanged function
      event.data.sizeId = null; //will set this to previous row's sizeId in takeoffItemChanged function
      this.systems.forEach(x => {
        if (x.picklistId === event.data.picklistId) {
          event.data.picklistName = x.picklistName;
        }
      });

      this.picklistFacade.selectTakeoffPicklist(event.data.picklistId);
    } else {
      // items and sizes need to be cleared
      this.picklistFacade.resetSelectedPicklist();
    }
  }

  addItem(event) {
    this.tickSheetDataGrid.instance.addRow();
    event.stopPropagation();
    //this.isEditing = true;
    this.currentlyEditingTicksheet.emit(true);
    this.editIndex = 0;
    if (this.activeAuditTrail.length > 1) {
      // Focus on the second cell if this isn't the first takeoff
      this.tickSheetDataGrid.instance.focus(this.tickSheetDataGrid.instance.getCellElement(this.editIndex, 1));
    }
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

  startRun(data) {
    const valid = this.tickSheetDataGrid.instance.getController('validating').validate(true);
    if (valid) {
      data.data.isValid = true;
      if (this.appendExistingTakeoff && data.data.quantity !== 0) {
        data.data.isAddition = true;
      } else {
        data.data.isAddition = false;
      }
      this.saveData();
      this.takeoffTicksheetCanvasEvent.emit({
        command: COMMAND.startRun,
        commandArgs: data.data,
        message: null
      });
    }
  }

  onCellPrepared(e) {
    if (e.data) {
      e.data.isValid = this.isValidRecord(e.data);
    }
  }

  onKeyDown(event) {
    if (event.event.key === 'Escape') {
      this.cancelEdit({ cancelBubble: false });
    }
  }

  endRun() {
    let command = null;
    const validateResult = this.tickSheetDataGrid.instance.getController('validating').validate(true);
    if (validateResult) {
      this.saveData();
      //check if end run clicked while run was in progress and row is valid but quantity missing
      if (!this.activeRun || this.activeRun.length === 0) {
        let validRecord = this.checkRowIsValid(this.pendingRunRowIdx);
        if (!validRecord) {
          this.deleteInvalidRow(this.pendingRunRowIdx, this.pendingRunId, this.pendingRunTakeoffId);
        } else {
          this.tickSheetDataGrid.instance.saveEditData();
          command = COMMAND.endRun;
        }
      } else {
        this.tickSheetDataGrid.instance.saveEditData();
        command = COMMAND.endRun;
      }
      //  this.tickSheetDataGrid.instance.cancelEditData();
    } else {
      this.tickSheetDataGrid.instance.cancelEditData();
      command = COMMAND.cancelRun;
    }
    this.isEditing = false;
    this.currentlyEditingTicksheet.emit(false);
    this.clearPendingRunValues();

    if (command) {
      this.takeoffTicksheetCanvasEvent.emit({
        command: command,
        commandArgs: { generateCommand: true },
        message: null
      });
    }
  }

  private clearPendingRunValues() {
    // this.isEditing = false;
    this.runPending = false;
    this.pendingRunTakeoffId = null;
    this.pendingRunId = null;
    this.pendingRunRowIdx = null;
  }

  endRunSkipSave() {
    const validateResult = this.tickSheetDataGrid.instance.getController('validating').validate(true);
    if (validateResult) {
      const command = COMMAND.endRun;
      this.clearPendingRunValues();
      this.takeoffTicksheetCanvasEvent.emit({
        command: command,
        commandArgs: null,
        message: null
      });
    }
  }

  cancelRun() {
    const command = COMMAND.cancelRun;
    this.clearPendingRunValues();
    this.takeoffTicksheetCanvasEvent.emit({
      command: command,
      commandArgs: null,
      message: null
    });
  }

  checkRowIsValid(idx) {
    if (!idx) {
      idx = 0;
    }
    let rows = this.tickSheetDataGrid.instance.getVisibleRows();
    let row = rows[idx];
    if (row && !row.data.quantity) {
      //devnote: quantity less than 0/negative is allowed
      return false;
    }
    return true;
  }

  saveData() {
    this.tickSheetDataGrid.instance.saveEditData();
    this.isEditing = false;
    this.currentlyEditingTicksheet.emit(false);
    this.editIndex = -1;
  }

  deleteRow(event, data) {
    let key = data.key ? data.key : data.data.id;

    if (this.pendingRunId && this.pendingRunId !== key) {
      return;
    }

    this.tickSheetDataGrid.instance.deleteRow(data.row.rowIndex);
    let command = null;
    let commandArgs = null;
    if (data.data.takeoffId && !this.runPending) {
      command = COMMAND.deleteByTakeoffId;
      commandArgs = data.data.takeoffId;
    } else if (this.pendingRunTakeoffId && this.runPending) {
      command = COMMAND.cancelRun;
    }

    if (command) {
      this.takeoffTicksheetCanvasEvent.emit({ command: command, commandArgs: commandArgs, message: null });
    }
    this.isEditing = false;
    this.currentlyEditingTicksheet.emit(false);
    this.editIndex = -1;
    this.takeoffFacade.deleteTakeoff(this.activeDrawing.id, data.data.id);
  }

  deleteSelectedRow() {
    var rowData = this.tickSheetDataGrid.instance.getVisibleRows()[this.editIndex];
    rowData.row = { rowIndex: rowData.rowIndex }; // Need to nest it like this to reuse deleteRow
    this.deleteRow(null, rowData);
  }

  cancelEdit(event) {
    if (event && !event.cancelBubble) {
      if (!this.addCustomSizeVisible && !this.searchItemStatus) {
        if (this.pendingRunTakeoffId != null) {
          this.deleteInvalidRow(this.pendingRunRowIdx, this.pendingRunId, this.pendingRunTakeoffId);
        } else {
          this.tickSheetDataGrid.instance.cancelEditData();
        }
      }
      this.clearPendingRunValues();
      this.isEditing = false;
      this.currentlyEditingTicksheet.emit(false);
      this.editIndex = -1;
      this.ref.detectChanges();
    }
  }

  deleteInvalidRow(rowIndex, id, takeoffId) {
    this.deleteRow(null, { row: { rowIndex: rowIndex }, data: { id: id, takeoffId: takeoffId } });
  }

  onRowUpdating(event) {
    if (event) {
      //don't count it as a bonafinde change if it's changing value during a new row create
      //which is handled in parent by evaluating event.sortDate != to our dummy 5/1/1970
      if (event.oldData && event.newData) {
        if (!event.oldData.fittingEntryId && event.oldData.itemId) {
          event.oldData.fittingEntryId = event.oldData.itemId; //fix for edge case if item desc is cleared out
        }
        this.userQuantityEdit = true; ///this is a hijack to assign to secondaryPayload userQuantityEdit
        //attribute but will tell takeoff and ticksheet component
        //to call the facade for save takeoff, renaming this attribute to dirtyFlag would be better

        if(event.newData && event.newData.sizeId && typeof event.newData.sizeId !== 'string'){
          const oldSize = event.newData.sizeId.previousValue;
          event.newData.sizeId = oldSize;
          event.newData.unitPrice = event.oldData.unitPrice;
          event.newData.unitLabor = event.oldData.unitLabor;
        }

        const newRecord = this.consolidateChanges(event.oldData, event.newData);
        if (this.isValidRecord(newRecord)) {
          this.updateRecord(newRecord); //update
          this.editIndex = -1;
        }
      } else {
        this.updateRecord(event.data); //insert
      }
    }
  }

  updateRecord(record) {
    const item = this.getItemById(record.itemId);
    record.itemName = item.itemName;
    this.saveRecord(record);
  }

  saveRecord(newRecord) {
    if (newRecord) {
      const updateItem = this.activeAuditTrail.find(this.findIndexToUpdate, newRecord.id);

      const selectedFitting: TakeoffPartView = this.items.find(
        item => item.fittingEntryId === newRecord.fittingEntryId
      );
      newRecord.materialName = selectedFitting.materialName;
      newRecord.itemType = selectedFitting.product;
      newRecord.manufacturerName = selectedFitting.manufacturerName;

      newRecord.userQuantityEdit = this.userQuantityEdit;

      newRecord.catalog = selectedFitting.catalog;

      const index = this.activeAuditTrail.indexOf(updateItem);
      if (index > 0) this.activeAuditTrail[index] = newRecord;

      this.takeoffTicksheetDataEvent.emit({ takeoff: newRecord });

      this.userQuantityEdit = false;
      this.isEditing = false;
      this.currentlyEditingTicksheet.emit(false);
      this.editIndex = -1;
      //devnote: endrun is a canvas command instruction
      //so this does not prevent the ticksheet quantity manual
      //entry of a 0 or negative value
      if (newRecord.quantity > 0) {
        // this is here for when the grid submits the record via checkbox click or delete
        this.endRunSkipSave();
      }
    }
  }

  findIndexToUpdate(newItem) {
    return newItem.id === this;
  }

  consolidateChanges(oldData, newData) {
    for (const property in oldData) {
      if (!newData.hasOwnProperty(property)) {
        newData[property] = oldData[property];
      }
    }
    return newData;
  }

  isValidRecord(record) {
    if (record) {
      let isValid = true;
      if(typeof record.sizeId !== "string"){
        return false;
      }
      if (
        !record.fittingEntryId ||
        !record.systemId ||
        !record.picklistId ||
        !record.itemId ||
        (!record.sizeId && !record.jobItem)
      )
        isValid = false;

      return isValid;
    }
    return false;
  }

  onQuantityChanged(data: any, data2: any): void {
    data.setValue(data2);
  }

  setMaterialValue(rowData: any, value: any): void {
    rowData.itemId = null;
    (<any>this).defaultSetCellValue(rowData, value);
  }

  setItemValue(rowData: any, value: any): void {
    rowData.sizeId = null;
    (<any>this).defaultSetCellValue(rowData, value);
  }

  setSizeValue(rowData: any, value: any): void {
    (<any>this).defaultSetCellValue(rowData, value);
  }

  systemChanged(event, item, setValueMethod) {
    const material = this.getPicklistById(event.value);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemColor', material.color);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemId', material.systemId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemName', material.systemName);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'picklistId', material.picklistId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'picklistName', material.picklistName);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'jobItem', material.jobItem);
    setValueMethod(material.id);

    // set the selected picklist
    this.picklistFacade.selectTakeoffPicklist(material.picklistId);
  }

  takeoffItemChanged(event, ekp, setValueMethod) {
    if (event) {
      let isCustomItem = false;
      if (event.fittingEntryId) {
        ekp.data.isValid = true;
        this.cancelRun();
        const itemType = event.type;

        this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'type', itemType);
        this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'fittingEntryId', event.fittingEntryId);
        this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'catalog', event.catalog);

        if (event.fittingEntryId.startsWith('cust_') && event.catalog === Catalog.Custom) {
          isCustomItem = true;
          this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'customItem', isCustomItem);
        } else {
          this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'customItem', isCustomItem);
        }
        setValueMethod(event.fittingEntryId);
        this.picklistFacade.selectTakeoffItem(event.fittingEntryId);
      } else {
        //perform a search in the dialog to create a new custom item
        this.createCustomItem(event.name, ekp.data.picklistId);
      }
      // const sizeToCopy = this.autoAssignedSize ? this.autoAssignedSize : this.rememberSize;
      if (this.autoAssignedSize !== 'sizeNotFound') {
        ekp.data.sizeId = this.autoAssignedSize;
        ekp.data.type = event.type;
        this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'sizeId', this.autoAssignedSize);

        this.loadPriceBasedOnSize(ekp.data.sizeId, ekp.rowIndex);

        if (ekp.data.quantity === 0) {
          //start a new run if quantity is 0 and size has been changed
          this.initNewRun = true;
          this.newRunInfo = ekp;
          this.loadingEvent.emit(true);
        }
      }
    } else {
      ekp.data.isValid = false;
    }
  }

  itemSizeChanged(event, ekp, setValueMethod) {
    if (event) {
      this.currentSizeOnEdit = event.value == null ? event : event.value;
      this.currentRowIndexOnEdit = ekp.row.rowIndex;
      if (event.tag) {
        this.customSizeItem = new CustomSizeViewModel();
        //this.customSizeItem.size = event.name;
        this.addCustomSizeVisible = true;
      } else {
        let value;
        if (event.value) {
          value = event.value;
          ekp.data.isValid = true;
        } else {
          //when there is a custom item the size is selected based on ng-select which return the value selected on event (not on event.value)
          value = event;
          ekp.data.isValid = true;
        }
        setValueMethod(value);
        this.loadPriceBasedOnSize(value, ekp.row.rowIndex);
      }
      //   if (ekp.data.quantity === 0) {
      //     //start a new run if quantity is 0 and size has been changed
      //  //   this.initNewRun = true;
      //  //   this.newRunInfo = ekp;
      //     this.loadingEvent.emit(true);
      //   }
    } else {
      ekp.data.isValid = false;
      return;
    }
  }

  showCreateNewSize() {
    this.customSizeItem = new CustomSizeViewModel();
    this.addCustomSizeVisible = true;
  }

  onCreateCustomSize(customSize: CustomSizeData) {
    this.newCustomSizeItem = new CustomSizeViewModel();
    (this.newCustomSizeItem.laborHours = customSize.laborHours === undefined ? 0 : customSize.laborHours),
      (this.newCustomSizeItem.unitPrice = customSize.unitPrice === undefined ? 0 : customSize.unitPrice);
    (this.newCustomSizeItem.size = customSize.size), (this.newCustomSizeItem.itemId = null);

    this.addCustomSizeVisible = false;
    this.picklistFacade.addCustomSize(this.newCustomSizeItem);
    this.loadingEvent.emit(false);
  }

  onCancelCustomSize(e) {
    this.addCustomSizeVisible = false;
    this.tickSheetDataGrid.instance.cellValue(
      this.currentRowIndexOnEdit,
      'sizeId',
      !this.currentSizeOnEdit ? 'No Size' : this.currentSizeOnEdit
    );
    this.saveData(); //without this, weird things happen when end user selects esc key
    this.loadingEvent.emit(false);
  }

  private getPicklistById(id) {
    const splitted = id.split('|', 2);
    const pid = splitted[0];
    const systemId = splitted[1];
    for (const picklist of this.systems) {
      if (picklist.picklistId === pid && picklist.systemId === systemId) {
        return picklist;
      }
    }
  }

  getItemById(id: string): TakeoffPartView {
    const target = this.items.find(x => x.fittingEntryId === id);
    return target;
  }

  onCreateJobItem(item: CreateJobItemModel) {
    this.contentDataService.setJobItemStatus(false);
    this.picklistFacade.createNewJobItem(item);
  }

  onCancelJobItem() {
    this.contentDataService.setJobItemStatus(false);
  }

  addTag(name) {
    return { name: name, tag: true };
  }

  addTagSize(name) {
    return { name: name, tag: true };
  }

  onCreateNewSize(e, search) {
    if (search) {
      this.picklistFacade.addCustomSize(search);
    }
  }

  //consuming drawingscale that was formerly called from takeoffcomponent
  onScaleChangedEvent(event: any) {
    this.scaleChangedEvent.emit(event);
  }

  onCalibrateScaleEvent(event: any) {
    this.calibrateScaleEvent.emit(event);
  }

  onCancelCalibrateScaleEvent() {
    this.cancelCalibrateScaleEvent.emit();
  }

  onCalibrateKnownLengthChangedEvent(event: any) {
    this.calibrateKnownLengthChangedEvent.emit(event);
  }

  //devnote: without this, spinner was eternally spinning with no way to stop it
  //when escape key used in new size or job item popup
  onInitialized(e) {
    e.component.registerKeyHandler('escape', function(arg) {
      arg.stopPropagation();
    });
  }

  // devnote: recent article on how to handle selected row highlight
  // https://www.devexpress.com/Support/Center/Question/Details/T641429/datagrid-how-to-highlight-an-entire-row-on-a-cell-click-in-editing-mode-in-angular
  rowClicked(event) {
    this.isGridClicked = this.isEditing = true;
    event.component.editRow(event.rowIndex);
    if (event.rowType !== 'data') return;
  }

  itemCustomSearch(searchTerm, itemData) {
    return (
      itemData.itemName.toLowerCase().indexOf(searchTerm.toLowerCase()) >= 0 ||
      itemData.product.toLowerCase().indexOf(searchTerm.toLowerCase()) >= 0
    );
  }

  itemSearchEnterClick() {
    if (document.getElementsByClassName('ng-option-marked').length == 0) {
      let createItemDiv = document.getElementById('createNewItemDiv');
      if (createItemDiv) {
        createItemDiv.click();
      }
    }
  }

  sizeSearchEnterClick() {
    if (document.getElementsByClassName('ng-option-marked').length == 0) {
      let newSizeDiv = document.getElementById('createNewSizeDiv');
      if (newSizeDiv) {
        newSizeDiv.click();
      }
    }
  }

  fetchPriceForLuckinsItems(id: string) {
    this.picklistFacade.startSpinnerForGettingPricing();
    this.contentDataFacade.fetchPriceForLuckinsItems(id);
  }

  loadPriceBasedOnSize(sizeId: string, rowIndex: number) {
    this.picklistFacade.selectedTakeoffItem$.pipe(take(1)).subscribe(result => {
      if(result != null) {
        if (this.isUKLicense && result.catalog === Catalog.Luckins) {
          this.fetchPriceForLuckinsItems(result.fittingEntryId);
        } else {
          this.picklistFacade.selectItemSize(sizeId, rowIndex);
        }
      }
    });
  }

  isManuallyChanged(cell) {
    return cell.data[cell.column.dataField + 'ManuallyChanged'];
  }

  ngOnDestroy() {
    if (this.isUKLicense) {
      this.contentDataFacade.unloadPricing();
    }

    this.picklistFacade.unloadPricing();
    this.alive = false;
  }

  formatTotalValue(unit: number, quantity: number, digits: number) {
    let number = unit * quantity;
    let formattedResult: string | number;
    if (number || number === 0) {
      formattedResult = number;
    } else {
      formattedResult = '';
    }
    formattedResult = this.translocoDecimalPipe.transform(formattedResult, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
    return formattedResult;
  }

  startNewTakeoff() {
    if (this.isEditing) {
      this.cancelEdit({ cancelBubble: false });
    }
    this.currentTarget = null;
    let options: AuditTrailRecord = {};
    if (this.activeAuditTrail && this.activeAuditTrail.length > 0) {
      //devnote: copy values from last row taken off which will always be
      //the last record in the list
      const activeAuditTrialLength = this.activeAuditTrail.length - 1;
      const existingPicklistId = this.activeAuditTrail[activeAuditTrialLength].picklistId;
      options = {
        systemColor: this.activeAuditTrail[activeAuditTrialLength].systemColor,
        systemId: this.activeAuditTrail[activeAuditTrialLength].systemId,
        systemName: this.activeAuditTrail[activeAuditTrialLength].systemName,
        picklistId: this.activeAuditTrail[activeAuditTrialLength].picklistId,
        flatId: this.activeAuditTrail[activeAuditTrialLength].flatId, //is concatenation of this.activeAudit
        jobItem: this.activeAuditTrail[activeAuditTrialLength].jobItem
          ? this.activeAuditTrail[activeAuditTrialLength].jobItem
          : false,
        picklistName: ''
      };

      this.systems.forEach(x => {
        if (x.picklistId === existingPicklistId) {
          options.picklistName = x.picklistName;
        }
      });

      this.picklistFacade.selectTakeoffPicklist(existingPicklistId);
    } else {
      // items and sizes need to be cleared
      this.picklistFacade.resetSelectedPicklist();
    }
    options.drawingName = this.activeDrawing.name;
    this.takeoffFacade.startRun(this.activeDrawing.id, this.activeDrawing.estimateId, options);
  }

  addNewTakeoffSystemChanged(event) {
    const material = this.getPicklistById(event);
    let options: AuditTrailRecord = {
      systemId: null,
      systemName: null,
      systemColor: null,
      picklistId: null,
      picklistName: null,
      jobItem: null,
      fittingEntryId: null
    };

    if (material) {
      options.systemId = material.systemId;
      options.systemName = material.systemName;
      options.systemColor = material.color;
      options.picklistId = material.picklistId;
      options.picklistName = material.picklistName;
      options.flatId = event;
      options.jobItem = material.jobItem;
      options.fittingEntryId = '';

      this.picklistFacade.selectTakeoffPicklist(material.picklistId);
    }

    if (options.systemId) {
      this.takeoffFacade.updateRun(options, null);
    }
  }

  addNewTakeoffItemChanged(event) {
    let options: AuditTrailRecord = {
      catalog: null,
      type: null,
      fittingEntryId: null,
      quantity: 0,
      customItem: false,
      materialName: null,
      itemType: null,
      manufacturerName: null,
      sizeId: null,
      catalog: null
    };

    if (event.fittingEntryId) {
      options.type = event.type;
      options.fittingEntryId = options.itemId = event.fittingEntryId;
      options.quantity = 0;
      options.catalog = event.catalog;
      if (event.fittingEntryId.startsWith('cust_') && options.catalog === Catalog.Custom) {
        options.customItem = true;
      } else {
        options.customItem = false;
      }
      this.picklistFacade.selectTakeoffItem(event.fittingEntryId);

      const selectedFitting: TakeoffPartView = this.items.find(item => item.fittingEntryId === event.fittingEntryId);
      if (selectedFitting) {
        options.materialName = selectedFitting.materialName;
        options.itemType = selectedFitting.product;
        options.manufacturerName = selectedFitting.manufacturerName;
        options.catalog = selectedFitting.catalog;
        const item = this.getItemById(event.fittingEntryId);
        options.itemName = item.itemName;
      }

      if (this.autoAssignedSize !== 'sizeNotFound') {
        options.sizeId = this.autoAssignedSize;
        this.loadPriceBasedOnSize(options.sizeId, 0);
      }

      this.takeoffFacade.updateRun(options, null);
    } else {
      if (event.name && this.selectedPicklistId) {
        this.createCustomItem(event.name, this.selectedPicklistId);
      }
    }
  }

  addNewTakeoffSizeChanged(event) {
    const options: AuditTrailRecord = {
      sizeId: null
    };
    if (event && event.tag) {
      this.customSizeItem = new CustomSizeViewModel();
      this.customSizeItem.size = event.name;
      this.addCustomSizeVisible = true;
    } else {
      let value;
      if (event && event.value) {
        value = event.value;
      } else if (event === 'No Size') {
        value = event;
      } else {
        // if no event.value they didn't select a valid size, reject
        return;
      }
      options.sizeId = value;
      this.loadPriceBasedOnSize(options.sizeId, 0);
      this.takeoffFacade.updateRun(options, null);
    }
  }

  updateNewRunPriceAndLabor(unitPrice, unitLabor) {
    const options: AuditTrailRecord = {
      unitPrice: unitPrice,
      unitLabor: unitLabor
    };
    this.takeoffFacade.updateRun(options, null);
  }

  addNewTakeoffQuantityChanged(event) {
    const options: AuditTrailRecord = {
      quantity: 0,
      userQuantityEdit: true
    };
    options.quantity = event ? event : 0;
    this.takeoffFacade.updateRun(options, null);
  }

  cancelNewTakeoff() {
    this.takeoffFacade.runCancelled();
  }

  endNewTakeoff(event) {
    event.drawingId = this.activeDrawing.id;
    this.takeoffFacade.endNewRun(true, event);
  }

  @HostListener('window:mouseup', ['$event'])
  mouseUp(event){
    if(this.isEditing) {
      var targetRow = event.target.closest('.dx-data-row');
      var targetDropdown = event.target.closest('.dx-overlay-wrapper.dx-dropdowneditor-overlay.dx-popup-wrapper.dx-dropdownlist-popup-wrapper.dx-selectbox-popup-wrapper');
      // make sure click is not in row or in one of the dropdowns in editable row
      if(!(targetRow != null && targetRow.getAttribute('aria-rowindex') == (this.editIndex + 1))
        && targetDropdown == null && !(event.target.id == "delete-selected-row") ) {
          if(this.isGettingPricing){
            this.cancelEdit({cancelBubble: false});
          } else{
          this.saveData();
          }

      }
    }
  }

}
