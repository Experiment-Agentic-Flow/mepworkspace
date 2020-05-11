import { Component, OnDestroy, OnInit, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';
// TODO: Add common to paths
import { LibraryData as LibraryDataVM } from "libs/twine-libraries/src/lib/models/viewmodel/librarydata";
import { LibraryDataDto } from "libs/twine-persist/src/lib/costlibraries/models/dto/librarydata";
import { LibraryDto } from "libs/twine-persist/src/lib/costlibraries/models/dto/library";
import { CostCenterDto } from "libs/twine-persist/src/lib/costcenters/models/dto/costcenter";
import { Cost as CostVM } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { CostCenter as CostCenterVM } from 'libs/twine-libraries/src/lib/models/viewmodel/costcenter';
import { CostType as CostTypeVM } from 'libs/twine-libraries/src/lib/models/viewmodel/costtype';
import { Item as ItemVM } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { Wbs as WbsVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { WbsTypeDto } from "libs/twine-persist/src/lib/wbses/models/wbstype.model"
import { WbsType as WbsTypeVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { WbsService } from 'libs/twine-persist/src/lib/wbses/services/wbs.service';
import { WbsTypeService } from 'libs/twine-persist/src/lib/wbses/services/wbstype.service';
import { TextInputLogic } from "../../common/textinput/TextInputLogic";
import { ChipSelection, FilterChipConfig } from '../../components/costlibraries/chip/ChipComponent';
import { ChipPanelService } from "../../components/costlibraries/chip-panel/chip-panel-service"
import { ItemsContainerComponent } from "../../components/costlibraries/ItemsContainer/ItemsContainerComponent";
import { forkJoin, throwError } from 'rxjs';
import { catchError } from "rxjs/operators";
import * as fc from "../../common/filters/filter-conditions"
import { FilterSource } from "../../common/filters/filter-source"
import { WbsDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbs';
import { IconButtonComponent } from '../../common/buttons/IconButtonComponent';
import { nameof } from "../../utils/nameof";
import { ItemFieldNames } from 'libs/twine-persist/src/lib/costlibraries/models/dto/item';
import { UnitDto } from "libs/twine-persist/src/lib/units/models/dto/unit-dto";
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss'],
  host: { class: "h-100" }
})
export class CostLibraryComponent implements OnInit, OnDestroy {

  @ViewChild(ItemsContainerComponent, { static: false }) itemsContainerComponent: ItemsContainerComponent;
  @ViewChild("filter", { static: true }) filterButton: IconButtonComponent;

  @Input() id: string;

  library: LibraryDataVM;

  // Tuple of [text, value]
  //readonly breadcrumbItems: [string, string][] = [];

  costLibraryId: string;
  sub: any;

  // Use settings panel to rename or remove
  readonly wbsTypeChipConfig = new FilterChipConfig();
  readonly costCenterChipConfig = new FilterChipConfig();
  readonly costCenterInput = new TextInputLogic();

  showFilter = false;
  filterSource: FilterSource[];
  filterSourceComp = new Array<any>();

  get hasCostCenters() {
    return this.library && this.library.costCenters && this.library.costCenters.length > 0;
  }
  get existingItems(): Array<ItemVM> {
    return this.library.items.filter(it => !it.isNewRow);
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private costLibraryService: CostLibraryService,
    private costCenterService: CostCenterService,
    private costTypeService: CosttypeService,
    private wbsTypeService: WbsTypeService,
    private wbsService: WbsService,
    private unitService: UnitService,
    private chipPanelService: ChipPanelService,
    private translation: TranslocoService) {
    this.library = new LibraryDataVM();

    this.costCenterInput.validatorKey = () => this.validateCostCenterInputKey();
    this.costCenterInput.validatorBlur = () => this.validateCostCenterInputBlur();
    this.costCenterInput.showError = false;
  }

  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
      let costLibraryId = params['costLibraryId'];

      var instance = this;
      forkJoin([
        this.costLibraryService.getLibraryForSpreadsheet(costLibraryId),  // Can pipe to catch error here if desired.
        this.wbsTypeService.get<WbsTypeDto[]>(), // Should this get from store?  Maybe since WbsTypes are pretty global.
        this.wbsService.get<WbsDto[]>(), // Should this get from store?  Maybe since WbsTypes are pretty global.
        this.costTypeService.getAllCostTypes(),
        this.unitService.get<UnitDto[]>()
      ])
      .pipe(
        catchError(error => {
          console.log("Error getting library", error);
          return throwError(error);
        })
      )
      .subscribe(
        ([libraryDto, systemWbsTypeDtos, systemWbsDtos, systemCostTypes, units]) => {
          const systemWbsTypes = systemWbsTypeDtos.map(wbsTypeDto => WbsTypeVM.fromDto(wbsTypeDto));
          WbsTypeVM.buildHierarchy(systemWbsTypes);

          const systemWbses = systemWbsDtos.map(wbsDto => WbsVM.fromDto(wbsDto, systemWbsTypes));
          WbsVM.buildHierarchy(systemWbsTypes, systemWbses);

          const costTypes = systemCostTypes.map(ctDto => CostTypeVM.fromDto(ctDto));

          instance.library = LibraryDataVM.fromDto(libraryDto, systemWbsTypes, systemWbses, costTypes, units);
          this.itemsContainerComponent.libraryLoaded(instance.library);
          this.selectedChipWbsTypes = instance.library.wbsTypes.filter(wt => !wt.isJobCostCategory);
          instance.setBreadcrumbs(instance.library.name);
        })
    });
  }

  ngOnDestroy() {
    if (this.sub)
      this.sub.unsubscribe();
  }

  setBreadcrumbs(libName: string) {
    /*this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText("Generic_CostLibraries"), "/libraries"]);
    this.breadcrumbItems.push([libName, ""]);*/
    this.setFilterSource();

    let element = document.getElementById("add-itemButton");

    if (element) {
      element.focus();
    }
  }

  navigateTo(url: string) {
    this.router.navigate([url]);
  }

  onKeyUpBreadcrumb(event: KeyboardEvent, url: string) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateTo(url);
    }
  }

  // May not needed if receiving SignalR for ME
  onLibraryUpdated(value: { library: LibraryDataDto, fieldName: string, extra?: any }) {
    switch (value.fieldName) {
      case nameof<LibraryDataDto>("name"):
        this.library.name = /*this.breadcrumbItems[1][0] =*/ value.library.name;
        break;
      case nameof<LibraryDataDto>("isOnline"):
        this.library.isOnline = value.library.isOnline;
        break;
      case nameof<LibraryDataDto>("costCenters"):
        let ccDto = new CostCenterDto();
        ccDto.name = value.extra as string;
        ccDto.libraryId = this.library.id;

        // Adding the first CC will convert items' cost entries from default, AND enable pricing
        this.costCenterService.add(ccDto).subscribe(
          data => {
            ccDto.id = data.id;
            let ccVM = CostCenterVM.fromDto(ccDto);
            this.library.addCostCenter(ccVM);
            // Tell CC panel
            this.chipPanelService.chipAdded.emit({ panelId: "panelCostCenters", vm: ccVM });
            // and items
            if (this.library.costCenters.length == 1) {
              this.itemsContainerComponent.costCenterAdded(ccVM);
              this.itemsContainerComponent.costCenterSwitched(ccVM, undefined);
            }
            this.getLastModified();
          },
          error => {
            // TODO: Show error to user?
            console.log("Error adding cost center", error);
          }
        );
        break;
    }

    if (value.library) {
      this.library.lastModified = value.library.lastModified;
      this.library.lastModifiedBy = value.library.lastModifiedBy;
    }
  }

  private getLastModified() {
    this.costLibraryService.getById(this.library.id).subscribe(
      (data: LibraryDataDto) => {
        this.library.lastModified = data.lastModified;
        this.library.lastModifiedBy = data.lastModifiedBy;
      }
    );
  }

  // this does not add the item to the DB.  The specifications call for the item to be added to the DB when the user gives the
  // the item a unique code, so that is handled in the ItemFormItemRowComponent
  addItem() {
    // Filtering and adding item are kind of exclusive: It makes no sense to filter the only expanded item, and new item added from expansion
    // may be filtered out if filter condition isn't met. So for adding item, filtering must be turned off; but for filtering, collapsing expanded item
    // may hide errors (like duplicate code) returned from server after collapsing.
    if (this.showFilter) {
      this.filterButton.buttonClicked();
    }

    const item = new ItemVM();
    item.libraryId = this.library.id;
    item.library = this.library;
    item.id = undefined;
    item.code = undefined;
    item.takeOffUnit = "";
    item.formulaId = "";

    item.costs = {};
    item.wbses = {};

    if (this.itemsContainerComponent.addItemRow(item))
      this.library.items.push(item);
  }

  // Wbs Types Stuff

  /**
   * Gets suggestions of possible Wbs types based on the provided string.
   * @param value The string value to find suggestions for.
   * @returns An array of suggested Wbs types that may match the provided string value.
   * @
   */
  getAddWbsTypeSuggestions(value: string): WbsTypeVM[] {
    value = value.toLowerCase();
    var suggestions = this.library.systemWbsTypes
      // Filter to those wbs types that have not already been added.
      .filter(swt => this.library.wbsTypes.every(wt => wt.id !== swt.id))
      // Filter to those wbs types that contain the string value (case insensitive).
      .filter(swt => swt.name.toLowerCase().includes(value))
      // Filter out the job cost category types
      .filter(swt => !swt.isJobCostCategory)
      // Filter out offline types
      .filter(swt => swt.isOnline)
      // Filter out children of hierarchical types
      .filter(swt => !swt.parent);

    if (suggestions.length > 0) {
      return suggestions.sort((a, b) => a.name.localeCompare(b.name));
    }

    var noResults = new WbsTypeVM();
    noResults.id = undefined;
    noResults.name = this.myTl('noMatchesFound');

    return [noResults];
  }

  public myTl(key: string): string {
    return this.translation.translate('costLibrary.' + key);
  }

  private _chipCostCenters: CostCenterVM[];

  getChipCostCenters(): CostCenterVM[] {
    if (this.library && this.library.costCenters && !this._chipCostCenters) {
      // Make a shallow copy
      this._chipCostCenters = this.library.costCenters.slice();
    }

    return this._chipCostCenters;
  }

  private _chipWbsTypes: WbsTypeVM[];

  // get the library wbs types minus job cost category
  getChipWbsTypes(): WbsTypeVM[] {
    //this works but then somehow makes the above getAddWbsTypeSuggestions never get called
    //return this.library.wbsTypes.filter(wt => !wt.isJobCostCategory);

    //so...
    if (this.library && this.library.wbsTypes && !this._chipWbsTypes)
      this._chipWbsTypes = this.library.wbsTypes.filter(wt => !wt.isJobCostCategory);

    return this._chipWbsTypes;
  }

  addWbsTypeValidator(value: string): string {
    return undefined;
  }

  onWbsTypeAdd(addMe: WbsTypeVM | undefined) {
    if (!addMe || addMe.id == undefined) {
      this.chipPanelService.doneAdding.emit("panelWbsTypes");
      return;
    }

    if (this.pendingAddWbsTypeIds.any(id => id === addMe.id)) {
      return;
    }
    this.pendingAddWbsTypeIds.push(addMe.id);

    var patch = new JsonPatch();
    patch.add("/workBreakdownTypeIds/-", addMe.id);

    this.costLibraryService
      .update(this.library.id, patch)
      .subscribe(
        (data: LibraryDataDto) => {
          this.library.addWbsType(addMe);
          this.chipPanelService.chipAdded.emit({ panelId: "panelWbsTypes", vm: addMe });
          this.chipPanelService.doneAdding.emit("panelWbsTypes");
          this.library.lastModified = data.lastModified;
          this.library.lastModifiedBy = data.lastModifiedBy;
          this._chipWbsTypes = undefined;

          // we are making an assumption here that newly added chips are set to "selected" when added
          this.selectedChipWbsTypes.push(addMe);
          this.pendingAddWbsTypeIds.remove(addMe.id);

          // Focus on Add WBS
          let element = document.getElementById("panelWbsTypesAddButton");

          if (element) {
            element.focus();
          }
        },
        err => {
          this.chipPanelService.doneAdding.emit("panelWbsTypes");
          console.log(err) // TODO: Handle error correctly.
          this.pendingAddWbsTypeIds.remove(addMe.id)
        }
      );
  }

  pendingAddWbsTypeIds: string[] = [];

  onRemoveWbsType(id: string) {
    const ids: string[] = [];
    const tmp: WbsTypeVM[] = [];

    this.library.wbsTypes.forEach(vm => {
      if (vm.id !== id) {
        ids.push(vm.id);
        tmp.push(vm);
      }
    });
    this.library.wbsTypes = tmp;

    var patch = new JsonPatch();
    patch.replace("/workBreakdownTypeIds", ids);

    // TODO: API removes WBS items of id; may use different end point
    this.costLibraryService
      .update(this.library.id, patch)
      .subscribe(
        (data: LibraryDataDto) => {
          this.selectedChipWbsTypes.findAndRemove(wt => wt.id == id);
          this.chipPanelService.chipRemoved.emit({ panelId: "panelWbsTypes", dataId: id });
          this.library.lastModified = data.lastModified;
          this.library.lastModifiedBy = data.lastModifiedBy;
          this._chipWbsTypes = undefined;
        },
        err => console.log(err) // TODO: Handle error correctly.
      );
  }

  selectedChipWbsTypes: WbsTypeVM[] = [];

  onSelectWbsType(what: ChipSelection) {
    this.selectedChipWbsTypes = [];

    let nsel = what.selected.length;
    for (let ix = 0; ix < nsel; ix++) {
      let id = what.selected[ix].substr("panelWbsTypes-".length);
      let wt = this.library.systemWbsTypes.find(wt => wt.id == id);
      if (wt) {
        this.selectedChipWbsTypes.push(wt);
      }
    }

    // For expanded row to resize tabs
    if (this.itemsContainerComponent.expanded.isExpanded) {
      window.dispatchEvent(new Event('resize'));
    }
  }

  wbsTypeToStringFormatter(wbsType: WbsTypeVM): string {
    return wbsType && wbsType.name || "";
  }

  // Cost center stuff
  addingCostCenter: boolean;
  maxCostCenterNameLength = CostCenterDto.constraints.name.maxLength;

  addCostCenter() {
    let name = this.costCenterInput.value.trim();

    // Do nothing if empty or error
    if (name == "" || this.costCenterInput.hasError) return;

    let dto = new CostCenterDto();
    dto.name = name;
    dto.libraryId = this.library.id;

    this.costCenterService.add(dto).subscribe(
      data => {
        this.costCenterAdded(data);
        this.getLastModified();
      },
      error => {
        // TODO: Show error to user?
        console.log("Error adding cost center", error);
      }
    );
  }

  onCostCenterEditorFocusOut() {
    if (!this.costCenterInput.hasError) {
      this.chipPanelService.doneAdding.emit("panelCostCenters");
    }
  }

  // public for testing
  costCenterAdded(dto: CostCenterDto) {
    let vm = CostCenterVM.fromDto(dto);
    this.library.addCostCenter(vm);
    // Required for update
    this._chipCostCenters = undefined;

    this.chipPanelService.chipAdded.emit({ panelId: "panelCostCenters", vm: vm });
    this.addingCostCenter = false;
    this.itemsContainerComponent.costCenterAdded(vm);
  }

  onSelectCostCenter(selection: ChipSelection) {
    let newSelection: CostCenterVM[] = [];
    selection.selected.forEach(chipId => {
      let index = chipId.indexOf("-");
      let id = chipId.substr(index + 1);

      let vm = this.library.costCenters.firstOrDefault(wt => wt.id == id);
      if (vm)
        newSelection.push(vm);
    });

    this.itemsContainerComponent.filterCostCenters(newSelection);
    // For expanded row to resize tabs
    if (this.itemsContainerComponent.expanded.isExpanded) {
      window.dispatchEvent(new Event('resize'));
    }
  }

  removeCostCenter(id: string) {
    const cc = this.library.costCenters.mustFind(c => c.id === id);

    if (this.library.costCenters.length > 1) {
      this.costCenterService.delete(id).subscribe(
        () => {
          this.library.removeCostCenter(cc);
          // Don't update here; subtle bug happened: Last chip "a" is displayed instead of "b" when re-enabling pricing
          //this._chipCostCenters = undefined;
          this.itemsContainerComponent.costCenterDeleted(cc.name);

          this.chipPanelService.chipRemoved.emit({ panelId: "panelCostCenters", dataId: id });
          this.getLastModified();
        },
        error => console.log("Error deleting cost center", error)
      );
    } else {
      // Deleting the last CC will convert items' cost entries to default, AND disable pricing
      this.costCenterService.delete(id).subscribe(
        () => {
          this.library.removeCostCenter(cc);
          // But update here
          this._chipCostCenters = undefined;
          this.chipPanelService.chipRemoved.emit({ panelId: "panelCostCenters", dataId: cc.id });
          this.itemsContainerComponent.costCenterSwitched(undefined, cc.name);
          this.getLastModified();
        },
        error => console.log("Error deleting cost center", error)
      );
    }
  }

  onCostCenterRenamed(dto: CostCenterDto) {
    const vm = this.library.costCenters.mustFind(cc => cc.id == dto.id);
    const oldName = vm.name;
    vm.name = dto.name;
    this.itemsContainerComponent.costCenterRenamed(vm, oldName);
    this.getLastModified();
    this.chipPanelService.chipRenamed.emit({ panelId: "panelCostCenters", dataId: dto.id, newName: dto.name });
  }

  validateCostCenterInputKey() {
    if (this.costCenterInput.value.length > CostCenterDto.constraints.name.maxLength) {
      this.costCenterInput.errorCode = 'chipNameMaxLength';
      this.costCenterInput.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
      return false;
    }
    this.costCenterInput.errorCode = '';
    return true;
  }

  validateCostCenterInputBlur() {
    if (this.costCenterInput.dirty) {
      const ln = this.costCenterInput.value.trim().toLowerCase();
      if (this.library.costCenters.any(p => p.name.toLowerCase() === ln)) {
        this.costCenterInput.errorCode = 'costCenterAlreadyExists';
        return false;
      }
    }
    return true;
  }

  // WBS stuff
  // private async AddWbsType(wbsTypeIn: WbsTypeDto) {
  //   let wbsType: WbsTypeDto;

  //   try {
  //     let wbstype$ = this.wbsTypeService.add(wbsTypeIn);
  //     wbsType = await wbstype$.toPromise();
  //   } catch (err) {
  //     console.log(err.message);
  //   }

  //   return wbsType;
  // }

  // private async AddWbs(wbsIn: WbsDto) {
  //   let wbs: WbsDto;

  //   try {
  //     let wbs$ = this.wbsService.add(wbsIn);
  //     wbs = await wbs$.toPromise();
  //   } catch (err) {
  //     console.log(err.message);
  //   }

  //   return wbs;
  // }

  // private async UpdateLibraryWbs(library: LibraryDto) {

  //   try {
  //     let patch = new JsonPatch();
  //     patch.replace("workBreakdownTypeIds", library.workBreakdownTypeIds);
  //     let library$ = this.costLibraryService.update(this.library.id, patch);
  //     await library$.toPromise();
  //   } catch (err) {
  //     console.log(err.message);
  //   }
  // }

  // private async importChildren(wbsTypes: WbsTypeDto[], parentLevel: number, parent: WbsDto, nChildren: number) {
  //   for (let ix = 0; ix < nChildren; ix++) {
  //     let wbs = new WbsDto();
  //     wbs.code = parent.code + (ix + 1);
  //     wbs.name = wbsTypes[parentLevel + 1].name + " " + parent.code + (ix + 1);
  //     wbs.parentWorkBreakDownId = parent.id;
  //     wbs.workBreakDownTypeId = wbsTypes[parentLevel + 1].id;
  //     wbs = await this.AddWbs(wbs);

  //     if (parentLevel + 2 < wbsTypes.length) {
  //       await this.importChildren(wbsTypes, parentLevel + 1, wbs, nChildren);
  //     }
  //   }
  // }

  // importTestData() {
  //   this.wbsTypeService.get().subscribe(
  //     data => {
  //       let wbsTypes = data as WbsTypeDto[];
  //       if (wbsTypes.length == 0) {
  //         let ok = confirm("Click OK to create 4-level CSI system wbs test data");
  //         if (ok)
  //           this.importTestWbses();
  //       } else {
  //         alert("System wbs data already exists");
  //       }
  //     },
  //     error => {

  //     });
  // }

  // private async importTestWbses() {
  //   //create a 4 level csi type hierarchy
  //   var hier4 = ["CSI", "Div", "Maj", "Min", "Sec"];
  //   var wbsTypes: WbsTypeDto[] = [];
  //   for (let ix = 0; ix < hier4.length; ix++) {
  //     let wbstype = new WbsTypeDto();
  //     wbstype.order = ix + 1;
  //     wbstype.code = hier4[ix];
  //     wbstype.name = hier4[ix];
  //     if (ix > 0)
  //       wbstype.parentWorkBreakDownTypeId = wbsTypes[ix - 1].id;

  //     wbstype = await this.AddWbsType(wbstype);
  //     wbsTypes[ix] = wbstype;
  //   }

  //   //create heir4 wbses
  //   let level = 1;
  //   for (let ix = 0; ix < 3; ix++) {
  //     let wbs = new WbsDto();
  //     wbs.code = "" + (ix + 1);
  //     wbs.name = wbsTypes[level].name + " " + (ix + 1);
  //     wbs.workBreakDownTypeId = wbsTypes[level].id;
  //     wbs = await this.AddWbs(wbs);

  //     await this.importChildren(wbsTypes, level, wbs, 3);
  //   }

  //   let library = new LibraryDto();
  //   library.id = this.library.id;
  //   library.name = this.library.name;
  //   library.notes = this.library.notes;
  //   library.workBreakdownTypeIds = [];
  //   library.workBreakdownTypeIds.push(wbsTypes[0].id);
  //   await this.UpdateLibraryWbs(library);

  //   //this.library.wbsTypes.push(csiWbsType);
  //   //library.systemWbsTypes.push(csiWbsType);
  // }

  // Filtering stuff
  toggleFilter() {
    this.showFilter = !this.showFilter;
  }

  updateSearchResult(result: any[]) {
    this.itemsContainerComponent.itemsFiltered(result);
  }

  dataItemCode: FilterSource;
  private dataCostCategory: FilterSource;
  // Since new ItemVM is added w/o costs, we need a "none" entry in cost types
  private costTypesWithNone: CostTypeVM[] = [];
  private static readonly noneCtId = "0";

  private setFilterSource() {
    // Library is loaded already
    this.dataItemCode = new FilterSource("code", this.myTl('filterItemCode'));
    // May just use item codes now that they're unique in a library
    this.dataItemCode.source = this.existingItems;
    // Use ItemVM.code as display
    this.dataItemCode.textName = "code";
    this.dataItemCode.filterFunc = CostLibraryComponent.filterByItemCode;
    this.dataItemCode.useCondition = true;
    this.dataItemCode.condition = new fc.NoneCondition();
    this.dataItemCode.isDataNullable = false;

    this.dataCostCategory = new FilterSource("costs", this.myTl('filterCostCategory'));
    // Use CostType.name as display by default
    this.dataCostCategory.filterFunc = CostLibraryComponent.filterByCostCategory;
    // Enable condition in future
    this.filterSource = [this.dataItemCode, this.dataCostCategory];

    this.updateItemCostTypesForFilter(false);
  }

  private updateItemCostTypesForFilter(initSource: boolean = true) {
    // Uncomment WHEN needed
    //this.library.updateItemCostTypes();

    // Use library's cost types that are used by its items (costs)
    this.costTypesWithNone = [];

    if (this.library.items.length > 0) {
      if (this.library.items.any(it => Object.keys(it.costs).length == 0)) {
        const ctNone = new CostTypeVM();
        ctNone.id = CostLibraryComponent.noneCtId;
        ctNone.name = this.myTl('filterBlank');
        this.costTypesWithNone.push(ctNone);
      }

      this.library.systemCostTypes.forEach(ct => {
        if (this.library.itemUsesCostTypeById(ct.id)) {
          this.costTypesWithNone.push(ct);
        }
      });
    }

    this.dataCostCategory.source = this.costTypesWithNone;
    if (initSource) {
      this.dataCostCategory.initDisplaySource();
    }
  }

  static filterByItemCode(item: any, columnName: string, filterColumnValues: any[], condition: fc.FilterCondition): boolean {
    if (item[columnName]) {
      // ItemVM.code is string, so check item id; can't do so if code isn't unique
      let result: boolean;
      if (item["id"]) {
        result = filterColumnValues.includes(item["id"].toString());
      }
      else {
        const prop = item[columnName];
        result = filterColumnValues.includes(prop.toString());
      }

      // Apply condition to above true results
      if (result && condition && condition.type != fc.FilterConditionTypes.None) {
        result = result && condition.eval(item["code"]);
      }

      return result;
    }
    else {
      return false;
    }
  }

  static filterByCostCategory(item: any, columnName: string, filterColumnValues: any[]): boolean {
    let costs: { [costTypeCode: string]: CostVM } = item[columnName];

    if (Object.keys(costs).length > 0) {
      // ItemVM.costs is a dictionary, so loop thru it. Example:
      // filterColumnValues has CT ID 3 and 5, and costs has 3 and 4
      // then found
      for (let prop in costs) {
        let cost: CostVM = costs[prop];
        if (filterColumnValues.includes(cost.costType.id)) {
          return true;
        }
      }
      return false;
    }
    else {
      return filterColumnValues.includes(CostLibraryComponent.noneCtId);
    }
  }

  onItemFieldChanged(change: object) {
    this.getLastModified();
    const values = change["values"];
    const fieldName = values["fieldName"];

    if (fieldName == "id") {
      const item = change["item"];
      this.dataItemCode.addItem(item);

      // Since dataItemCode uses library.items as its source, add the item to recordSrc backup
      if (this.dataItemCode.filterComponent && this.dataItemCode.filterComponent.originalRecordSrc) {
        const target = this.dataItemCode.filterComponent.originalRecordSrc.firstOrDefault(rs => rs.id == item.id);
        if (!target)
          this.dataItemCode.filterComponent.originalRecordSrc.push(item);
      }

      if (values["restored"] != undefined) {
        this.updateItemCostTypesForFilter();
      }
    }
    else if (fieldName == ItemFieldNames.code) {
      const filter = this.dataItemCode.dispalySource.firstOrDefault(it => it.text === values["oldValue"]);
      if (filter) {
        filter.text = values[ItemFieldNames.code];
      }
    } else if (fieldName == ItemFieldNames.costTypes) {
      this.updateItemCostTypesForFilter();
    }
  }

  onItemDeleted(item: ItemVM) {
    this.getLastModified();
    this.updateItemCostTypesForFilter();

    const filter = this.dataItemCode.dispalySource.firstOrDefault(f => f.text === item.code);
    if (filter) {
      // Remove its filter
      this.dataItemCode.dispalySource.remove(filter);

      // Since data1 uses library.items as its source, remove the item from recordSrc backup
      if (this.dataItemCode.filterComponent && this.dataItemCode.filterComponent.originalRecordSrc) {
        const target = this.dataItemCode.filterComponent.originalRecordSrc.firstOrDefault(rs => rs.id == item.id);
        if (target) {
          this.dataItemCode.filterComponent.originalRecordSrc.remove(target);
        }
      }
    }
  }
  // End Filtering stuff

  focusOutHideSidePanel: boolean = true;

  onModalChanged(open: boolean) {
    this.focusOutHideSidePanel = !open;
    if (!open) {
      document.getElementById("closeButton").focus();
    }
  }
}
