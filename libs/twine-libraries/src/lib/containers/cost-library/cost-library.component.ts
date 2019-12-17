import { Component, OnDestroy, OnInit, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
// TODO: Add common to paths
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { LibraryDto } from "apps/twineui/src/app/dto/library";
import { CostCenterDto } from "apps/twineui/src/app/dto/costcenter";
import { CostVM } from "apps/twineui/src/app/viewModel/cost";
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeDto } from "libs/twine-persist/src/lib/wbses/models/wbstype.model"
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { WbsService } from 'libs/twine-persist/src/lib/wbses/services/wbs.service';
import { WbsTypeService } from 'libs/twine-persist/src/lib/wbses/services/wbstype.service';
import { LocalizationManager } from "../../common/localization/LocalizationManager";
import { TextInputLogic } from "../../common/textinput/TextInputLogic";
import { ChipSelection, FilterChipConfig } from '../../components/costlibraries/chip/ChipComponent';
import { ChipPanelService } from "../../components/costlibraries/chip-panel/chip-panel-service"
import { ItemsContainerComponent } from "../../components/costlibraries/ItemsContainer/ItemsContainerComponent";
import { FieldUtils } from '../../utils/fieldutils/fieldutils';
import { forkJoin } from 'rxjs';
import * as fc from "../../common/filters/filter-conditions"
import { FilterSource } from "../../common/filters/filter-source"
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { IconButtonComponent } from '../../common/buttons/IconButtonComponent';
import { nameof } from "../../utils/nameof";
import { ItemFieldNames } from 'apps/twineui/src/app/dto/item';
import { UnitDto } from "apps/twineui/src/app/dto/unit-dto";
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';

@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss'],
  host: { class: "h-100" }
})
export class CostLibraryComponent implements OnInit, OnDestroy {

  @ViewChild(ItemsContainerComponent, { static: true }) itemsContainerComponent: ItemsContainerComponent;
  @ViewChild("filter", { static: true }) filterButton: IconButtonComponent;

  @Input() id: string;

  library: LibraryDataVM;

  // Tuple of [text, value]
  //readonly breadcrumbItems: [string, string][] = [];

  costLibraryId: string;
  private sub: any;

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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private costLibraryService: CostLibraryService,
    private costCenterService: CostCenterService,
    private costTypeService: CosttypeService,
    private wbsTypeService: WbsTypeService,
    private wbsService: WbsService,
    private unitService: UnitService,
    private chipPanelService: ChipPanelService) {
    this.library = new LibraryDataVM();

    this.costCenterInput.validatorKey = () => this.validateCostCenterInputKey();
    this.costCenterInput.validatorBlur = () => this.validateCostCenterInputBlur();
    this.costCenterInput.showError = false;
  }

  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
      let costLibraryId = params['costLibraryId'];
      let isSampleLib = costLibraryId == LibraryDataVM.sampleId;

      if (!isSampleLib) {

        var instance = this;
        forkJoin([
          this.costLibraryService.getLibraryForSpreadsheet(costLibraryId),  // Can pipe to catch error here if desired.
          this.wbsTypeService.get<WbsTypeDto[]>(), // Should this get from store?  Maybe since WbsTypes are pretty global.
          this.wbsService.get<WbsDto[]>(), // Should this get from store?  Maybe since WbsTypes are pretty global.
          this.costTypeService.getAllCostTypes(),
          this.unitService.get<UnitDto[]>()
        ]).subscribe(
          ([libraryDto, systemWbsTypeDtos, systemWbsDtos, systemCostTypes, units]) =>
          {
            const systemWbsTypes = systemWbsTypeDtos.map(wbsTypeDto => WbsTypeVM.fromDto(wbsTypeDto));
            WbsTypeVM.buildHierarchy(systemWbsTypes);

            const systemWbses = systemWbsDtos.map(wbsDto => WbsVM.fromDto(wbsDto, systemWbsTypes));
            WbsVM.buildHierarchy(systemWbsTypes, systemWbses);

            const costTypes = systemCostTypes.map(ctDto => CostTypeVM.fromDto(ctDto));

            instance.library = LibraryDataVM.fromDto(libraryDto, systemWbsTypes, systemWbses, costTypes, units);
            this.itemsContainerComponent.libraryLoaded(instance.library);
            this.selectedChipWbsTypes = instance.library.wbsTypes.filter(wt => !wt.isJobCostCategory);
            instance.setBreadcrumbs(instance.library.name);
          }),
          err => console.log(err) // TODO: Handle error correctly.
      } else {
        this.library = LibraryMock.createMockLibrary(costLibraryId);
        this.selectedChipWbsTypes = this.library.wbsTypes.filter(wt => !wt.isJobCostCategory);
        this.setBreadcrumbs(this.library.name);
      }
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
    document.getElementById("add-itemButton").focus();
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
  onLibraryUpdated(value: {library: LibraryDataDto, fieldName: string, extra?: any}){
    switch (value.fieldName) {
      case nameof<LibraryDataDto>("name"):
        this.library.name = /*this.breadcrumbItems[1][0] =*/ value.library.name;
        break;
      case nameof<LibraryDataDto>("isOnline"):
        this.library.isOnline = value.library.isOnline;
        break;
      case nameof<LibraryDataDto>("costCenters"):
        if (!this.library.isSampleLib && value.extra) {
          let ccDto = new CostCenterDto();
          ccDto.name = value.extra as string;
          ccDto.libraryId = this.library.id;

          // Adding the first CC will convert items' cost entries from default, AND enable pricing
          this.costCenterService.add(ccDto).subscribe(
            data => {
              ccDto.id = data.id;
              let ccVM = CostCenterVM.fromDto(ccDto);
              this.library.costCenters.push(ccVM);
              // Tell CC panel
              this.chipPanelService.chipAdded.emit({panelId: "panelCostCenters", vm: ccVM});
              // and items
              if (this.library.costCenters.length == 1)
              {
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
        }
        break;
    }

    if (value.library){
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

    // support notion of a isSampleLib
    if (this.library.isSampleLib){
      item.id = `Test Item Id ${Math.random()}`;
      item.code = (Math.random() * 10000).toString();
      item.description = `Test Item ${Math.random()}`;  // TODO: I18N
      item.takeOffUnit = "each";
      item.formulaId = "1";
    }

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
      .filter(swt => ! swt.isJobCostCategory)
      // Filter out offline types
      .filter(swt => swt.isOnline)
      // Filter out children of hierarchical types
      .filter(swt => ! swt.parent);

      if(suggestions.length > 0) {
        return suggestions.sort((a, b) => a.name.localeCompare(b.name));
      }

      var noResults = new WbsTypeVM();
      noResults.id = undefined;
      noResults.name = "No matches found";

      return [noResults];
  }

  private _chipCostCenters: CostCenterVM[];

  getChipCostCenters(): CostCenterVM[] {
    if (this.library && this.library.costCenters && ! this._chipCostCenters){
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
    if (this.library && this.library.wbsTypes && ! this._chipWbsTypes)
      this._chipWbsTypes = this.library.wbsTypes.filter(wt => !wt.isJobCostCategory);

    return this._chipWbsTypes;
  }

  addWbsTypeValidator(value: string): string {
    return undefined;
  }

  onWbsTypeAdd(addMe: WbsTypeVM | undefined) {
    if(!addMe || addMe.id == undefined) {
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
          this.chipPanelService.chipAdded.emit({panelId: "panelWbsTypes", vm: addMe});
          this.chipPanelService.doneAdding.emit("panelWbsTypes");
          this.library.lastModified = data.lastModified;
          this.library.lastModifiedBy = data.lastModifiedBy;
          this._chipWbsTypes = undefined;
          
          // we are making an assumption here that newly added chips are set to "selected" when added
          this.selectedChipWbsTypes.push(addMe);
          this.pendingAddWbsTypeIds.remove(addMe.id);

          // Focus on Add WBS
          document.getElementById("panelWbsTypesAddButton").focus();
        },
        err => {
          this.chipPanelService.doneAdding.emit("panelWbsTypes");
          console.log(err) // TODO: Handle error correctly.
          this.pendingAddWbsTypeIds.remove(addMe.id)
        }
      );
  }

  private pendingAddWbsTypeIds: string[] = [];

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
          this.chipPanelService.chipRemoved.emit({panelId: "panelWbsTypes", dataId: id});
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

    if (!this.library.isSampleLib){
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
    } else {
      dto.id = "" + (this.library.costCenters.length + 1);
      this.costCenterAdded(dto);
    }
  }

  onCostCenterEditorFocusOut() {
    if (!this.costCenterInput.hasError){
      this.chipPanelService.doneAdding.emit("panelCostCenters");
    }
  }

  // public for testing
  costCenterAdded(dto: CostCenterDto){
    let vm = CostCenterVM.fromDto(dto);
    this.library.costCenters.push(vm);
    // Required for update
    this._chipCostCenters = undefined;

    this.chipPanelService.chipAdded.emit({panelId: "panelCostCenters", vm: vm});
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
          this.library.costCenters.remove(cc);
          // Don't update here; subtle bug happened: Last chip "a" is displayed instead of "b" when re-enabling pricing
          //this._chipCostCenters = undefined;
          this.itemsContainerComponent.costCenterDeleted(cc.name);

          this.chipPanelService.chipRemoved.emit({panelId: "panelCostCenters", dataId: id});
          this.getLastModified();
        },
        error => console.log("Error deleting cost center", error)
      );
    } else {
      // Deleting the last CC will convert items' cost entries to default, AND disable pricing
      this.costCenterService.delete(id).subscribe(
        () => {
          this.library.costCenters.remove(cc);
          // But update here
          this._chipCostCenters = undefined;
          this.chipPanelService.chipRemoved.emit({panelId: "panelCostCenters", dataId: cc.id});
          this.itemsContainerComponent.costCenterSwitched(undefined, cc.name);
          this.getLastModified();
        },
        error => console.log("Error deleting cost center", error)
      );
    }
  }

  validateCostCenterInputKey(){
    if (this.costCenterInput.value.length > CostCenterDto.constraints.name.maxLength) {
      this.costCenterInput.errorCode = 'FieldDataError_ChipNameMaxLength';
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
        this.costCenterInput.errorCode = 'FieldDataError_CostCenterAlreadyExists';
        return false;
      }
    }
    return true;
  }

  // WBS stuff
  private async AddWbsType(wbsTypeIn: WbsTypeDto) {
    let wbsType: WbsTypeDto;

    try {
      let wbstype$ = this.wbsTypeService.add(wbsTypeIn);
      wbsType = await wbstype$.toPromise();
    } catch (err) {
      console.log(err.message);
    }

    return wbsType;
  }

  private async AddWbs(wbsIn: WbsDto) {
    let wbs: WbsDto;

    try {
      let wbs$ = this.wbsService.add(wbsIn);
      wbs = await wbs$.toPromise();
    } catch (err) {
      console.log(err.message);
    }

    return wbs;
  }

  private async UpdateLibraryWbs(library: LibraryDto) {

    try {
      let patch = new JsonPatch();
      patch.replace("workBreakdownTypeIds", library.workBreakdownTypeIds);
      let library$ = this.costLibraryService.update(this.library.id, patch);
      await library$.toPromise();
    } catch (err) {
      console.log(err.message);
    }
  }

  private async importChildren(wbsTypes: WbsTypeDto[], parentLevel: number, parent: WbsDto, nChildren: number) {
    for (let ix = 0; ix < nChildren; ix++) {
      let wbs = new WbsDto();
      wbs.code = parent.code + (ix + 1);
      wbs.name = wbsTypes[parentLevel + 1].name + " " + parent.code + (ix + 1);
      wbs.parentWorkBreakDownId = parent.id;
      wbs.workBreakDownTypeId = wbsTypes[parentLevel + 1].id;
      wbs = await this.AddWbs(wbs);

      if (parentLevel + 2 < wbsTypes.length) {
        await this.importChildren(wbsTypes, parentLevel + 1, wbs, nChildren);
      }
    }
  }

  importTestData () {
    this.wbsTypeService.get().subscribe(
      data => {
        let wbsTypes = data as WbsTypeDto[];
        if (wbsTypes.length == 0) {
          let ok = confirm("Click OK to create 4-level CSI system wbs test data");
          if (ok)
            this.importTestWbses();
        } else {
          alert("System wbs data already exists");
        }
      },
      error => {

      });
  }

  private async importTestWbses () {
    //create a 4 level csi type hierarchy
    var hier4 = ["CSI", "Div", "Maj", "Min", "Sec"];
    var wbsTypes: WbsTypeDto[] = [];
    for (let ix = 0; ix < hier4.length; ix++) {
      let wbstype = new WbsTypeDto();
      wbstype.order = ix + 1;
      wbstype.code = hier4[ix];
      wbstype.name = hier4[ix];
      if (ix > 0)
        wbstype.parentWorkBreakDownTypeId = wbsTypes[ix - 1].id;

      wbstype = await this.AddWbsType(wbstype);
      wbsTypes[ix] = wbstype;
    }

    //create heir4 wbses
    let level = 1;
    for (let ix = 0; ix < 3; ix++) {
      let wbs = new WbsDto();
      wbs.code = "" + (ix + 1);
      wbs.name = wbsTypes[level].name + " " + (ix + 1);
      wbs.workBreakDownTypeId = wbsTypes[level].id;
      wbs = await this.AddWbs(wbs);

      await this.importChildren(wbsTypes, level, wbs, 3);
    }

    let library = new LibraryDto();
    library.id = this.library.id;
    library.name = this.library.name;
    library.notes = this.library.notes;
    library.workBreakdownTypeIds = [];
    library.workBreakdownTypeIds.push(wbsTypes[0].id);
    await this.UpdateLibraryWbs(library);

    //this.library.wbsTypes.push(csiWbsType);
    //library.systemWbsTypes.push(csiWbsType);
  }

  // Filtering stuff
  toggleFilter() {
    this.showFilter = !this.showFilter;
  }

  updateSearchResult(result: any[]) {
    this.itemsContainerComponent.itemsFiltered(result);
  }

  private dataItemCode: FilterSource;
  private dataCostCategory: FilterSource;
  // Since new ItemVM is added w/o costs, we need a "none" entry in cost types
  private costTypesWithNone: CostTypeVM[] = [];
  private static readonly noneCtId = "0";

  private setFilterSource(){
    // Library is loaded already
    this.dataItemCode = new FilterSource("code", LocalizationManager.getElementText("Filter_Item_Code"));
    // May just use item codes now that they're unique in a library
    this.dataItemCode.source = this.library.items;
    // Use ItemVM.code as display
    this.dataItemCode.textName = "code";
    this.dataItemCode.filterFunc = CostLibraryComponent.filterByItemCode;
    this.dataItemCode.useCondition = true;
    this.dataItemCode.condition = new fc.NoneCondition();
    this.dataItemCode.isDataNullable = false;
    
    this.dataCostCategory = new FilterSource("costs", LocalizationManager.getElementText("Filter_Cost_Category"));
    // Use CostType.name as display by default
    this.dataCostCategory.filterFunc = CostLibraryComponent.filterByCostCategory;
    // Enable condition in future
    this.filterSource = [this.dataItemCode, this.dataCostCategory];

    this.updateItemCostTypesForFilter(false);
  }

  private updateItemCostTypesForFilter(initSource: boolean = true) {
    this.library.updateItemCostTypes();

    // Use library's cost types that are used by its items (costs)
    this.costTypesWithNone = [];

    if (this.library.items.length > 0) {
      const ctNone = new CostTypeVM();
      ctNone.id = CostLibraryComponent.noneCtId;
      ctNone.name = LocalizationManager.getElementText("CostType_Name_Blanks");
      this.costTypesWithNone.push(ctNone);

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
      if (result && condition && condition.type != fc.FilterConditionTypes.None){
        result = result && condition.eval(item["code"]);
      }

      return result;
    }
    else {
      return false;
    }
  }

  static filterByCostCategory(item: any, columnName: string, filterColumnValues: any[]): boolean {
    let costs: {[costTypeCode: string] : CostVM} = item[columnName];

    if (Object.keys(costs).length > 0) {
      // ItemVM.costs is a dictionary, so loop thru it. Example:
      // filterColumnValues has CT ID 3 and 5, and costs has 3 and 4
      // then found
      for (let prop in costs){
        let cost: CostVM = costs[prop];
        if (filterColumnValues.includes(cost.costType.id)){
          return true;
        }
      }
      return false;
    }
    else {
      return filterColumnValues.includes(CostLibraryComponent.noneCtId);
    }
  }

  onItemFieldChanged(change: object)
  {
    this.getLastModified();
    const values = change["values"];
    const fieldName = values["fieldName"];

    if (fieldName == "id"){
      const item = change["item"];
      this.dataItemCode.addItem(item);

      // Since dataItemCode uses library.items as its source, add the item to recordSrc backup
      if (this.dataItemCode.filterComponent && this.dataItemCode.filterComponent.originalRecordSrc){
        const target = this.dataItemCode.filterComponent.originalRecordSrc.firstOrDefault(rs => rs.id == item.id);
        if (!target)
            this.dataItemCode.filterComponent.originalRecordSrc.push(item);
      }

      if (values["restored"] != undefined) {
        this.updateItemCostTypesForFilter();
      }
    }
    else if (fieldName == ItemFieldNames.code){
      const filter = this.dataItemCode.dispalySource.firstOrDefault(it => it.text === values["oldValue"]);
      if (filter) {
          filter.text = values[ItemFieldNames.code];
      }
    } else if (fieldName == ItemFieldNames.costTypes) {
      this.updateItemCostTypesForFilter();
    }
  }

  onItemDeleted(item: ItemVM){
    this.getLastModified();
    this.updateItemCostTypesForFilter();

    const filter = this.dataItemCode.dispalySource.firstOrDefault(f => f.text === item.code);
    if (filter){
      // Remove its filter
      this.dataItemCode.dispalySource.remove(filter);

      // Since data1 uses library.items as its source, remove the item from recordSrc backup
      if (this.dataItemCode.filterComponent && this.dataItemCode.filterComponent.originalRecordSrc){
        const target = this.dataItemCode.filterComponent.originalRecordSrc.firstOrDefault(rs => rs.id == item.id);
        if (target){
          this.dataItemCode.filterComponent.originalRecordSrc.remove(target);
        }
      }
    }
  }
  // End Filtering stuff
}

export class LibraryMock {
  // public for testing; the function can be used to setup data
  // Put the long function here
  static createMockLibrary (libId: string) : LibraryDataVM {
    //TODO: get real library data
    var library = new LibraryDataVM;
    library.id = libId;
    library.items = [];
    library.wbsTypes = [];
    library.systemWbsTypes = [];
    library.systemWbses = [];
    library.systemCostTypes = [];
    library.costCenters = [];
    library.name = "Sample Cost Library";

    //cost types
    let costType = new CostTypeVM();
    costType.id = "1";
    costType.order = 1;
    costType.code = "FieldLabor";
    costType.name = "Field Labour";
    costType.displayNameConversion = "Productivity"
    costType.displayNameUnit = "Productivity Unit"
    costType.displayNameCode = "Mix"
    costType.displayNameRate = "Rate"
    costType.displayNameUnitCost = "Unit Cost"
    costType.iconName = CostTypeVM.iconNames.Labor
    
    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "2";
    costType.order = 2;
    costType.code = "Office Labor";
    costType.name = "Office Labour";
    costType.displayNameConversion = "Productivity"
    costType.displayNameUnit = "Productivity Unit"
    costType.displayNameCode = "Mix"
    costType.displayNameRate = "Rate"
    costType.displayNameUnitCost = "Unit Cost"
    costType.iconName = CostTypeVM.iconNames.Labor
  
    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "3";
    costType.order = 3;
    costType.code = "Material";
    costType.name = "Material";
    costType.displayNameConversion = "Conversion";
    costType.displayNameUnit = "Unit";
    costType.displayNameCode = "Price Link";
    costType.displayNameRate = "Price";
    costType.displayNameUnitCost = "Unit Cost";
    costType.displayNameQuantityAdjustment = "Waste";
    costType.iconName = CostTypeVM.iconNames.Material;

    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "4";
    costType.order = 4;
    costType.code = "TempMaterial";
    costType.name = "Temp Material";
    costType.displayNameConversion = "Conversion";
    costType.displayNameUnit = "Unit";
    costType.displayNameCode = "Price Link";
    costType.displayNameRate = "Price";
    costType.displayNameUnitCost = "Unit Cost";
    costType.displayNameQuantityAdjustment = "Waste";
    costType.iconName = CostTypeVM.iconNames.Material;

    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "5";
    costType.order = 5;
    costType.code = "Equipment";
    costType.name = "Equipment";
    costType.displayNameConversion = "Productivity";
    costType.displayNameUnit = "Productivity Unit";
    costType.displayNameCode = "Mix";
    costType.displayNameRate = "Rate";
    costType.displayNameUnitCost = "Unit Cost";
    library.systemCostTypes.push(costType);
    costType.iconName = CostTypeVM.iconNames.Equipment;

    costType = new CostTypeVM();
    costType.id = "6";
    costType.order = 6;
    costType.code = "Subcontractor";
    costType.name = "Subcontractor";
    costType.displayNameConversion = "Productivity";
    costType.displayNameUnit = "Productivity Unit";
    costType.displayNameUnitCost = "Unit Cost";
    costType.iconName = CostTypeVM.iconNames.Subcontractor;
    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "7";
    costType.order = 7;
    costType.code = "Other";
    costType.name = "Other";
    costType.displayNameUnitCost = "Unit Cost"
    costType.iconName = CostTypeVM.iconNames.Other;
    library.systemCostTypes.push(costType);

    //wbs types
    var csiWbsType = new WbsTypeVM();
    csiWbsType.id = "1";
    csiWbsType.order = 1;
    csiWbsType.code = "CSI";
    csiWbsType.name = "CSI";
    library.wbsTypes.push(csiWbsType);
    library.systemWbsTypes.push(csiWbsType);

    var divWbsType = new WbsTypeVM();
    divWbsType.id = "2";
    divWbsType.order = 2;
    divWbsType.code = "Division";
    divWbsType.name = "Division";
    divWbsType.parent = csiWbsType;
    library.systemWbsTypes.push(divWbsType);

    var majorWbsType = new WbsTypeVM();
    majorWbsType.id = "3";
    majorWbsType.order = 3;
    majorWbsType.code = "Major";
    majorWbsType.name = "Major Section";
    majorWbsType.parent = divWbsType;
    library.systemWbsTypes.push(majorWbsType);

    var minorWbsType = new WbsTypeVM();
    minorWbsType.id = "4";
    minorWbsType.order = 4;
    minorWbsType.code = "Minor";
    minorWbsType.name = "Minor Section";
    minorWbsType.parent = majorWbsType;
    library.systemWbsTypes.push(minorWbsType);

    var locWbsType = new WbsTypeVM();
    locWbsType.id = "5";
    locWbsType.order = 5;
    locWbsType.code = "Location";
    locWbsType.name = "Location";
    library.systemWbsTypes.push(locWbsType);

    var jobCostWbsType = new WbsTypeVM();
    jobCostWbsType.id = "6";
    jobCostWbsType.order = 7;
    jobCostWbsType.code = "JobCost";
    jobCostWbsType.name = "Job Cost Phase";
    library.wbsTypes.push(jobCostWbsType);
    library.systemWbsTypes.push(jobCostWbsType);

    var acctWbsType = new WbsTypeVM();
    acctWbsType.id = "7";
    acctWbsType.order = 6;
    acctWbsType.code = "Acct";
    acctWbsType.name = "Accounting";
    library.wbsTypes.push(acctWbsType);
    library.systemWbsTypes.push(acctWbsType);

    var wbs8WbsType = new WbsTypeVM();
    wbs8WbsType.id = "8";
    wbs8WbsType.order = 8;
    wbs8WbsType.code = "Wbs8";
    wbs8WbsType.name = "Wbs 8";
    library.wbsTypes.push(wbs8WbsType);
    library.systemWbsTypes.push(wbs8WbsType);

    var wbs9WbsType = new WbsTypeVM();
    wbs9WbsType.id = "9";
    wbs9WbsType.order = 9;
    wbs9WbsType.code = "Wbs9";
    wbs9WbsType.name = "Wbs 9";
    library.wbsTypes.push(wbs9WbsType);
    library.systemWbsTypes.push(wbs9WbsType);

    const wbsJccWbsType = new WbsTypeVM();
    wbsJccWbsType.id = "10";
    wbsJccWbsType.code = "JobCostCat";
    wbsJccWbsType.name = "Job Cost Category";
    wbsJccWbsType.order = 10;
    wbsJccWbsType.wbses = [];
    wbsJccWbsType.isJobCostCategory = true;
    library.wbsTypes.push(wbsJccWbsType);
    library.systemWbsTypes.push(wbsJccWbsType);

    library.wbsTypes.sort((wt1: WbsTypeVM, wt2: WbsTypeVM) => wt1.order - wt2.order);

    //system wbses (wbs items)
    var div = new WbsVM();
    div.id = "1";
    div.wbsType = library.systemWbsTypes[1];
    div.code = "03";
    div.name = "Concrete";
    library.systemWbses.push(div);

    var maj = new WbsVM();
    maj.id = "2";
    maj.wbsType = library.systemWbsTypes[2];
    maj.code = "0301";
    maj.name = "Concrete Cast In Place";
    maj.parent = div;
    library.systemWbses.push(maj);

    var min1 = new WbsVM();
    min1.id = "3";
    min1.wbsType = library.systemWbsTypes[3];
    min1.code = "030101";
    min1.name = "Concrete Material";
    min1.parent = maj;
    library.systemWbses.push(min1);

    var min2 = new WbsVM();
    min2.id = "4";
    min2.wbsType = library.systemWbsTypes[3];
    min2.code = "030102";
    min2.name = "Concrete Finishing";
    min2.parent = maj;
    library.systemWbses.push(min2);

    //////////////////////////
    // second division
    var div2 = new WbsVM();
    div2.id = "5";
    div2.wbsType = library.systemWbsTypes[1];
    div2.code = "02";
    div2.name = "Site Work";
    library.systemWbses.push(div2);

    var maj21 = new WbsVM();
    maj21.id = "6";
    maj21.wbsType = library.systemWbsTypes[2];
    maj21.code = "0201";
    maj21.name = "Grading";
    maj21.parent = div2;
    library.systemWbses.push(maj21);

    var maj22 = new WbsVM();
    maj22.id = "7";
    maj22.wbsType = library.systemWbsTypes[2];
    maj22.code = "0202";
    maj22.name = "Excavating";
    maj22.parent = div2;
    library.systemWbses.push(maj22);

    var min211 = new WbsVM();
    min211.id = "8";
    min211.wbsType = library.systemWbsTypes[3];
    min211.code = "020101";
    min211.name = "Site Clearing";
    min211.parent = maj21;
    library.systemWbses.push(min211);

    var min212 = new WbsVM();
    min211.id = "9";
    min212.wbsType = library.systemWbsTypes[3];
    min212.code = "020102";
    min212.name = "Grading for Slab";
    min212.parent = maj21;
    library.systemWbses.push(min212);

    var min221 = new WbsVM();
    min221.id = "10";
    min221.wbsType = library.systemWbsTypes[3];
    min221.code = "020201";
    min221.name = "Footing Excavation";
    min221.parent = maj22;
    library.systemWbses.push(min221);

    var min222 = new WbsVM();
    min222.id = "11";
    min222.wbsType = library.systemWbsTypes[3];
    min222.code = "020202";
    min222.name = "Column Excavation";
    min222.parent = maj22;
    library.systemWbses.push(min222);
    //////////////////////////

    var jc = new WbsVM();
    jc.id = "12";
    jc.wbsType = library.systemWbsTypes[5];
    jc.code = "03.100";
    jc.name = "Concrete Flatwork";
    library.systemWbses.push(jc);

    var acct1 = new WbsVM();
    acct1.id = "13";
    acct1.wbsType = library.systemWbsTypes[6];
    acct1.code = "111222";
    acct1.name = "Self Perform Concrete Work";
    library.systemWbses.push(acct1);

    var acct2 = new WbsVM();
    acct2.id = "14";
    acct2.wbsType = library.systemWbsTypes[6];
    acct2.code = "111333";
    acct2.name = "Self Perform Coordinated Concrete Work";
    library.systemWbses.push(acct2);

    var wbs8 = new WbsVM();
    wbs8.id = "15";
    wbs8.wbsType = library.systemWbsTypes[7];
    wbs8.code = "10";
    wbs8.name = "Subcontracted work";
    library.systemWbses.push(wbs8);

    var wbs9 = new WbsVM();
    wbs9.id = "16";
    wbs9.wbsType = library.systemWbsTypes[8];
    wbs9.code = "AA";
    wbs9.name = "Insured";
    library.systemWbses.push(wbs9);

    // add some mock JCCs so QA can test presence of JCC in cost tab
    let jcc = new WbsVM();
    jcc.id = "1";
    jcc.wbsType = wbsJccWbsType;
    jcc.code = "17";
    jcc.name = "JCC1";
    wbsJccWbsType.wbses.push(jcc);
    library.systemWbses.push(jcc);

    jcc = new WbsVM();
    jcc.id = "18";
    jcc.wbsType = wbsJccWbsType;
    jcc.code = "02";
    jcc.name = "JCC2";
    wbsJccWbsType.wbses.push(jcc);
    library.systemWbses.push(jcc);

    library.costCenters = [];

    let costCenter = new CostCenterVM();
    costCenter.id = "1";
    costCenter.order = 1;
    costCenter.name = "East";
    library.costCenters.push(costCenter);

    costCenter = new CostCenterVM();
    costCenter.id = "2";
    costCenter.order = 2;
    costCenter.name = "Central";
    library.costCenters.push(costCenter);

    //first item
    var item = new ItemVM();
    library.items.push(item);
    item.libraryId = library.id;
    item.library = library;
    item.id = "1";
    item.code = "0010";
    item.description = "4 inch concrete slab";
    item.takeOffUnit = "sqft";
    item.formulaId = "1";
    //item.costs = {};
    item.wbses = {};
    //item.costCenterCosts = {};
    item.costs = {};
    //item.costCenterCosts["_0"] = {};

    //first item costs
    var cost = new CostVM();
    cost.costType = library.systemCostTypes[0];
    cost.conversion = 0.1;
    cost.rate = 20;
    cost.unit = "hour";
    cost.unitCost = 2;
    item.costs[cost.costType.code] = cost;
    //item.costCenterCosts["_0"][cost.costType.code] = cost;

    cost = new CostVM();
    cost.costType = library.systemCostTypes[2];
    cost.conversion = 0.012345679012345678;
    cost.rate = 80;
    cost.unit = "cuyd";
    cost.unitCost = 4;
    item.costs[cost.costType.code] = cost;
    //item.costCenterCosts["_0"][cost.costType.code] = cost;

    //first item wbses
    item.wbses[minorWbsType.code] = min1;
    item.wbses[jobCostWbsType.code] = jc;
    item.wbses[acctWbsType.code] = acct1;
    item.wbses[wbs8WbsType.code] = wbs8;
    item.wbses[wbs9WbsType.code] = wbs9;

    let count = 10000;
    let breakpointHere = 1;

    for (let ix = 0; ix < count; ix++) {
      //second item
      item = new ItemVM();
      library.items.push(item);
      item.libraryId = library.id;
      item.library = library;
      item.id = "" + (ix + 2);
      item.code = "00" + ((ix + 2) * 10);
      item.description = "Concrete slab finishing with id=" + (ix + 2);
      item.takeOffUnit = "sqft";
      //item.costs = {};
      item.wbses = {};
      item.costs = {};
      //item.costCenterCosts = {};

      //second item costs
      cost = new CostVM();
      cost.costType = library.systemCostTypes[0];
      cost.conversion = 0.1;
      cost.rate = 20;
      cost.unit = "hour";
      cost.unitCost = 0.9876543209876543;
      item.costs[cost.costType.code] = cost;
      //item.costCenterCosts["_0"] = {};
      //item.costCenterCosts["_0"] [cost.costType.code] = cost;

      //second item wbses
      item.wbses[minorWbsType.code] = min2;
      item.wbses[jobCostWbsType.code] = jc;
      item.wbses[acctWbsType.code] = acct1;
      item.wbses[wbs8WbsType.code] = wbs8;
      item.wbses[wbs9WbsType.code] = wbs9;
      }

    library.items.forEach(i => {
        library.costCenters.forEach(cc => {
          LibraryMock.cloneCostsToCostCenter(i.costs, cc);
        });

        Object.keys(i.costs).forEach(costTypeCode => {
            if (costTypeCode.indexOf("@") < 0) {
                delete(i.costs[costTypeCode]);
            }
        });
    });

    return library;
  }

      // TODO: remove, this supports temporary code now, although
  static cloneCostsToCostCenter(costs:  { [costTypeCode: string] : CostVM }, costCenter: CostCenterVM): { [costTypeCode: string] : CostVM }{
      const cloned = {};

      Object.keys(costs).forEach(costTypeCode => {
          if (costTypeCode.indexOf("@") < 0) {
              const costItem = costs[costTypeCode];
              const copy = new CostVM();
              Object.assign(copy, costItem);
              copy.costCenter = costCenter;
              const key = FieldUtils.composeCostKey(costTypeCode, costCenter);
              costs[key] = copy;
          }
      });

      return cloned;
  }
}