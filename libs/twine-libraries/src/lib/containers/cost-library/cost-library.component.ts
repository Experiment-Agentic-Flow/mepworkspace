import { Component, OnDestroy, OnInit, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
// TODO: Add common to paths
import { LocalizationManager } from "../../common/localization/LocalizationManager"

import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { LibraryDto } from "apps/twineui/src/app/dto/library";
import { CostCenterDto } from "apps/twineui/src/app/dto/costcenter";
import { CostDto } from "apps/twineui/src/app/dto/cost";
import { CostVM } from "apps/twineui/src/app/viewModel/cost";
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeDto } from "libs/twine-persist/src/lib/wbses/models/wbstype.model"
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { CostTypeTemplates } from 'libs/twine-libraries/src/lib/components/costtype-row/costtype-templates';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { WbsService } from 'libs/twine-persist/src/lib/wbses/services/wbs.service';
import { WbsTypeService } from 'libs/twine-persist/src/lib/wbses/services/wbstype.service';
import { tap, catchError } from 'rxjs/operators';
import { LocalizationManager } from "../../common/localization/LocalizationManager";
import { TextInputComponent } from '../../common/textinput/TextInputComponent';
import { TextInputLogic } from "../../common/textinput/TextInputLogic";
import { ChipSelection, Type2ChipConfig } from '../../components/costlibraries/chip/ChipComponent';
import { ItemsContainerComponent } from "../../components/costlibraries/ItemsContainer/ItemsContainerComponent";
import { FieldUtils } from '../../utils/fieldutils/fieldutils';
import { forkJoin, of } from 'rxjs';
import * as fc from "../../common/filters/filter-conditions"
import { FilterSource } from "../../common/filters/filter-source"
import { Guid } from 'guid-typescript';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from '../../common/DataEntryLogic';
import { DataType } from 'wijmo/wijmo';


@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss']
})
export class CostLibraryComponent implements OnInit, OnDestroy {
  
  @ViewChild(ItemsContainerComponent) itemsContainerComponent: ItemsContainerComponent;

  @Input() id: string;

  library: LibraryDataVM;

  // Tuple of [text, value]
  readonly breadcrumbItems: [string, string][] = [];

  costLibraryId: string;
  private sub: any;
  
  // Use settings panel to rename or remove
  readonly wbsTypeChipConfig = new Type2ChipConfig();
  readonly costCenterChipConfig = new Type2ChipConfig();
  readonly costCenterInput = new TextInputLogic();

  showFilter = false;
  filterSource: FilterSource[];
  filterSourceComp = new Array<any>();

  constructor(
    private route: ActivatedRoute, 
    private costLibraryService: CostLibraryService,
    private costLibraryItemService: CostLibraryItemService,
    private costCenterService: CostCenterService,
    private wbsTypeService: WbsTypeService,
    private wbsService: WbsService) {
    this.library = new LibraryDataVM();

    // Don't check required name on blur or user can't cancel, and prefer setting maxLength to validating upon input
    // (ED - 061419)  Mala has requested that we allow unlimited input and display an error if it is more characters than allowed.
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
          of(CostTypeTemplates.getMockCostTypes())
        ]).subscribe(
          ([libraryDto, systemWbsTypeDtos, systemCostTypes]) =>
          {
            const systemWbsTypes = systemWbsTypeDtos.map(wbsTypeDto => WbsTypeVM.fromDto(wbsTypeDto));
            WbsTypeVM.buildHeirarchy(systemWbsTypes);

            // TODO: Probably need to convert system cost types to view models once they are dtos from a service.

            instance.library = LibraryDataVM.fromDto(libraryDto, systemWbsTypes, systemCostTypes);
            instance.setBreadcrumbs(this.library.name);
          }),
          err => console.log(err) // TODO: Handle error correctly.
      } else {
        this.library = this.createMockLibrary(costLibraryId);
        this.setBreadcrumbs(this.library.name);
      }
    });
  }

  ngOnDestroy() {
    if (this.sub)
      this.sub.unsubscribe();
  }

  mapWbsTypeDtoToVM(dto: WbsTypeDto, vm: WbsTypeVM): WbsTypeVM {
    Object.assign(vm, dto);
    return vm;
  }

  mapWbsDtoToVM(dto: WbsDto, vm: WbsVM): WbsVM {
    Object.assign(vm, dto);
    return vm;
  }

  mapLibraryDtoToVM(dto: LibraryDataDto) {
    let vm = this.library;

    vm.id = dto.id;
    vm.name = dto.name;
    vm.notes = dto.notes;
    vm.enablePricing = dto.enablePricing;


    if ( ! dto.costCenters)
        dto.costCenters = [];
        
    /* Remove test cost centers
    // temp code
    let mockcc = dto.costCenters.length == 0;
    if (mockcc) {
        let cc = new CostCenterDto()
        cc.name = "East";
        cc.id = "ccid_1";
        cc.libraryId = dto.id;
        dto.costCenters.push(cc);

        cc = new CostCenterDto()
        cc.name = "Central";
        cc.id = "ccid_2";
        cc.libraryId = dto.id;
        dto.costCenters.push(cc);
    }
    */
    this.library.costCenters = [];
    if (dto.enablePricing && dto.costCenters && dto.costCenters.length > 0){
      dto.costCenters.forEach(cc => {
        let ccvm = new CostCenterVM();
        this.mapCostCenterDtoToVM(cc, ccvm);
        this.library.costCenters.push(ccvm);
      });
    } 
    
    //TODO: get this from the correct place
    vm.systemCostTypes = CostTypeTemplates.getMockCostTypes();

    /*
    //get all wbstypes
    //vm.systemWbsTypes = 
    //TODO: should we get only the types that are in dto.workBreakdownTypeIds and related hierarchical types?
    let wbsTypes$ = this.wbsTypeService.get().toPromise();
    let wbsTypeDtos = await wbsTypes$ as WbsTypeDto[];

    vm.systemWbsTypes = [];
    wbsTypeDtos.forEach ( wbsTypeDto => {
      let wbsTypeVM = new WbsTypeVM();
      vm.systemWbsTypes.push(this.mapWbsTypeDtoToVM(wbsTypeDto, wbsTypeVM));
      //TODO: lookup wbs records to populate wbsTypeVM.wbses?
    });

    //convert array of wbstype ids to wbstype records
    vm.wbsTypes = [];
    dto.workBreakdownTypeIds.forEach( id => {
      let wt = vm.systemWbsTypes.find( t => t.id == id );
      if (wt)
        vm.wbsTypes.push(wt);
    });
    */

    
    this.wbsTypeService.get().subscribe( 
      data => {
        let wbsTypeDtos = data as WbsTypeDto[];
        vm.systemWbsTypes = [];
        wbsTypeDtos.forEach ( wbsTypeDto => {
          let wbsTypeVM = new WbsTypeVM();
          vm.systemWbsTypes.push(this.mapWbsTypeDtoToVM(wbsTypeDto, wbsTypeVM));
          //TODO: lookup wbs records to populate wbsTypeVM.wbses?  Do we ever use it?
        });

        //link parent wbstype records
        wbsTypeDtos.forEach ( wbsTypeDto => {
          let wt = vm.systemWbsTypes.find( t => t.id == wbsTypeDto.id);
          if (wt) {
            if (wbsTypeDto.parentWorkBreakDownTypeId) {
              let parent = vm.systemWbsTypes.find( t => t.id == wbsTypeDto.parentWorkBreakDownTypeId);
              if (parent) {
                wt.parent = parent;
              }
            }
          }
        });

        //link library wbstype records
        vm.wbsTypes = [];
        dto.workBreakdownTypeIds.forEach( id => {
          let wt = vm.systemWbsTypes.find( t => t.id == id );
          if (wt) {
            vm.wbsTypes.push(wt);
          }
        });

        this.wbsService.get().subscribe( 
          data => {
            let wbsDtos = data as WbsDto[];
            vm.systemWbses = [];
            wbsDtos.forEach ( wbsDto => {
              let wbsVM = new WbsVM();
              vm.systemWbses.push(this.mapWbsDtoToVM(wbsDto, wbsVM));
              //look up wbstype record
              wbsVM.wbsType = vm.systemWbsTypes.find( wt => wt.id == wbsDto.workBreakDownTypeId);
              if (!wbsVM.wbsType)
                console.log("wbstypeid not found " + wbsDto.workBreakDownTypeId)
            });
    
            //link parent wbses
            wbsDtos.forEach ( wbsDto => {
              if (wbsDto.parentWorkBreakDownId) {
                let wbsvm = vm.systemWbses.find( w => w.id == wbsDto.id);
                let parent = vm.systemWbses.find( w => w.id == wbsDto.parentWorkBreakDownId);
                if (wbsvm && parent) {
                    wbsvm.parent = parent;
                }
              }
            });

            //map the items
            this.library.items = [];
            dto.items.forEach(itemdto => {
              let itemvm = new ItemVM();
              this.mapItemDtoToVM(this.library, itemdto, itemvm);
              this.library.items.push(itemvm);
            });

            setTimeout(() => {
              this.library = this.duplicateLibrary(this.library);
            }, 1);
          },
          error => {
            console.log(error);
          });
      },
      error => {
        console.log(error);
      });

    /*
    //get all wbses
    //vm.systemWbses = 
    //TODO: we should get only the wbs of types that are in dto.workBreakdownTypeIds, and their related hierarchical wbses
    let wbsDtos$ = this.wbsService.get().toPromise();
    let wbsDtos = await wbsDtos$ as WbsDto[];
    vm.systemWbses = [];
    wbsDtos.forEach ( wbsDto => {
      let wbsVM = new WbsVM();
      vm.systemWbses.push(this.mapWbsDtoToVM(wbsDto, wbsVM));

      //look up wbstype record
      wbsVM.wbsType = vm.systemWbsTypes.find( wt => wt.id == wbsDto.workBreakDownTypeId);

      //link to parent - TODO: this assumes we get the records back in the same order they were created
      if (wbsDto.parentWorkBreakdownId) {
        let parentDto = wbsDtos.find(w => w.id == wbsDto.parentWorkBreakdownId);
        if (parentDto) {
          let parentVM = vm.systemWbses.find( w => w.id == parentDto.id);
          if (parentVM) {
            wbsVM.parent = parentVM;
          }
        }
      }
    });
    */

    /*
    this.wbsService.get().subscribe( 
      data => {
        let wbsDtos = data as WbsDto[];
        vm.systemWbses = [];
        wbsDtos.forEach ( wbsDto => {
          let wbsVM = new WbsVM();
          vm.systemWbses.push(this.mapWbsDtoToVM(wbsDto, wbsVM));

        //look up wbstype record
        wbsVM.wbsType = vm.systemWbsTypes.find( wt => wt.id == wbsDto.workBreakDownTypeId);

        //link to parent - TODO: this assumes we get the records back in the same order they were created
        if (wbsDto.parentWorkBreakdownId) {
          let parentDto = wbsDtos.find(w => w.id == wbsDto.parentWorkBreakdownId);
          if (parentDto) {
            let parentVM = vm.systemWbses.find( w => w.id == parentDto.id);
            if (parentVM) {
              wbsVM.parent = parentVM;
            }
          }
        }
      },
      error => {
        console.log(error);
      });
    */
  }

  refresh () {
    this.library = this.duplicateLibrary(this.library);
  }

  mapCostCenterDtoToVM(dto: CostCenterDto, vm: CostCenterVM){
    vm.id = dto.id;
    vm.name = dto.name;
    vm.libraryId = dto.libraryId;
  }

  mapItemDtoToVM(libraryVM: LibraryDataVM, dto: ItemDto, vm: ItemVM) {
    //vm.dto = dto;
    vm.code = dto.code;
    vm.description = dto.description;
    vm.formulaId = dto.formulaId;
    vm.id = dto.id;
    vm.isAssemblyHeader = dto.isAssemblyHeader;
    vm.libraryId = dto.libraryId;
    vm.note = dto.note;
    vm.partNumber = dto.partNumber;
    vm.priceCode = dto.priceCode;
    vm.takeoffUnit = dto.takeoffUnit;

    vm.costs = {};
    if (dto.costs) {
        Object.keys(dto.costs).forEach(costTypeCode => {
            const costDto = dto.costs[costTypeCode];
            if (costDto) {
                const cloned = new CostVM();
                this.mapCostDtoToVM(libraryVM, costDto, cloned);
                vm.costs[costTypeCode] = cloned;
            }
        });
    }

    //map the the item's wbs assignments
    vm.wbses = {};
    Object.keys(dto.workBreakDownIds).forEach( key => {
      let wbsid = dto.workBreakDownIds[key];
      let wbsvm = libraryVM.systemWbses.find(w => w.id == wbsid);
      vm.wbses[key] = wbsvm;
    });
  }

  mapCostDtoToVM(libraryVM: LibraryDataVM, dto: CostDto, vm: CostVM) {
    Object.keys(dto).forEach(key =>{
        if ( ! key.endsWith("Id"))
            vm[key] = dto[key];
    });
    if (dto.jobCostCategoryId) {
        const jccWbsType = libraryVM.systemWbsTypes.firstOrDefault(wbsType => wbsType.isJobCostCategory == true);
        if (jccWbsType && jccWbsType.wbses)
            vm.jobCostCategory = jccWbsType.wbses.firstOrDefault(jcc => jcc.id == dto.jobCostCategoryId);
    }

    if (dto.costCenterId) {
        if (libraryVM.costCenters)
            vm.costCenter = libraryVM.costCenters.firstOrDefault(cc => cc.id == dto.costCenterId);
    }

    if (dto.costTypeId) {
        if (libraryVM.systemCostTypes)
            vm.costType = libraryVM.systemCostTypes.firstOrDefault(ct => ct.id == dto.costTypeId);
    }
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText("Generic_CostLibraries"), "/libraries"]);
    this.breadcrumbItems.push([libName, ""]);
    this.setFilterSource();
  }

  //this is a fix (hack) for angular virtual scroll not refreshing the items list after adding a new item to it
  duplicateLibrary(old: LibraryDataVM): LibraryDataVM {
    let lib = new LibraryDataVM();

    //duplicate the library
    for (const key in old) {
      if (old.hasOwnProperty(key)) {
        lib[key] = old[key];
      }
    }

    //duplicate the items list
    lib.items = [];
    for (const key in old.items) {
      if (old.items.hasOwnProperty(key)) {
        lib.items[key] = old.items[key];
      }
    }
  
    return lib;
  }
/* Adding item to DB happens when the user enters a unique code, not right here.  See addItem() half a page down 
  public addItem() {
    const item = new ItemDto();
    item.libraryId = this.library.id;
    if (this.library.isSampleLib)
      item.id = `Test Item Id ${Math.random()}`;

    item.description = `Test Item ${Math.random()}`;  // TODO: I18N
    item.takeoffUnit = "each";
    item.code = "";
    item.formulaId = "1";
    item.costs = {};
    //item.costCenterCosts = {};


    //const itemVM = new ItemVM();
    //this.mapItemDtoToVM(item, itemVM);
    //this.library.items.push(itemVM);
    //this.itemsContainerComponent.addItemRow(itemVM);

    // pretty sure we don't add the item to the db yet, must wait for the user to enter a unique code

    //this.costLibraryItemsFacade.createCostLibraryItem(item);
    //console.log("created a new item " + item.id);
    //let dto = new ItemDto();
    //this.mapItemVMToDto(dto, item);

    if (!this.library.isSampleLib){
      // This adds item to DB, and cancel has to delete it from DB
      // TODO: Revisit
      this.costLibraryItemService.add(item).subscribe(data => {
        item.id = data.id;
        this.onItemAdded(item);
      }, error => {
        // Don't use + or it'll give [object Object]
        console.log ("error adding an item: ", error);
      });
    } else {
      this.onItemAdded(item);
    }
  }
*/
    // this version does not add the item to the DB.  The specifications call for the item to be added to the DB when the user gives the
    // the item a unique code, so that is handled in the ItemFormItemRowComponent
    public addItem() {
        const item = new ItemVM();
        item.libraryId = this.library.id;
        item.id = Guid.create().toString(); 
        item.code = undefined;
        item.takeoffUnit = "";
        item.formulaId = "";

    	// support notion of a isSampleLib
        if (this.library.isSampleLib)
            {
            item.id = `Test Item Id ${Math.random()}`;
            item.code = (Math.random() * 10000).toString();
            item.description = `Test Item ${Math.random()}`;  // TODO: I18N
            item.takeoffUnit = "each";
            item.formulaId = "1";
            }

        item.costs = {};
        item.wbses = {};

        if (this.itemsContainerComponent.addItemRow(item))
            this.library.items.push(item);

    }

  /*   Adding item to DB happens when the user enters a unique code, not right here.  See addItem() just above 
  private onItemAdded(item: ItemDto){
    const itemVM = new ItemVM();
    this.mapItemDtoToVM(item, itemVM);
    this.library.items.push(itemVM);
    this.itemsContainerComponent.addItemRow(itemVM);
    this.library = this.duplicateLibrary(this.library);

    console.log (`success adding an item: id=${item.id}`);
  }

  mapItemVMToDto(dto: ItemDto, vm: ItemVM) {
    const nameof = <T>(name: keyof T) => name;   
    Object.keys(vm).forEach(key => {
        const value = vm[key];
        const type = typeof value;
        if (type === "number" || type === "boolean" || type === "string" || value instanceof Date)
            dto[key] = value;
        else if (key == nameof<ItemVM>("costs")) {
            // need deep copy
        } else if (key == nameof<ItemVM>("wbses")) {
            // need deep copy
        }

    });
  }
  */

  // Wbs Types Stuff

  /**
   * Gets suggestions of possible Wbs types based on the provided string.
   * @param value The string value to find suggestions for.
   * @returns An array of suggested Wbs types that may match the provided string value.
   * @
   */
  getAddWbsTypeSuggestions(value: string): WbsTypeVM[] {
    value = value.toLowerCase();
    return this.library.systemWbsTypes
      // Filter to those wbs types that have not already been added.
      .filter(swt => this.library.wbsTypes.every(wt => wt.id !== swt.id))
      // Filter to those wbs types that contain the string value (case insensitive).
      .filter(swt => swt.name.toLowerCase().includes(value));
      // TODO: Should we sort so that those wbs types that start with the string come first?
  }

  addWbsTypeValidator(value: string): string {
    return undefined;
  }

  onWbsTypeAdd(addMe: WbsTypeVM | undefined) {
    if(!addMe) {
      console.log("Adding: Empty");
      return;
    }

    console.log("Adding: " + addMe.name);

    var patch = new JsonPatch();
    patch.add("/workBreakdownTypeIds/-", addMe.id);
    var library = this.library;
    this.costLibraryService
      .update(this.library.id, patch)
      .subscribe(
        data => {
          console.log("Added: " + addMe.name);
          library.addWbsType(addMe);
        },
        err => console.log(err) // TODO: Handle error correctly.
      );
  }

  onSelectWbsType(wbsType: WbsTypeVM) {
    // TODO: filtering items.
  }

  wbsTypeToStringFormatter(wbsType: WbsTypeVM): string {
    return wbsType && wbsType.name || "";
  }

  // Cost center stuff
  costCenterIdAdded: string;
  addingCostCenter: boolean;

  onBeginAddCostCenter(editor: TextInputComponent){
    this.costCenterInput.setInitialValue("");

    setTimeout(() => {
        if (editor)
          editor.onFocus();
    }, 250);
  }

  applyCostCenterChanges(editor: TextInputComponent) {
    let name = this.costCenterInput.value.trim();
    // Do nothing if center already there
    if (name == "" || this.library.costCenters.any(cc => cc.name === name))
      return;

    let dto = new CostCenterDto();
    dto.name = name;
    dto.libraryId = this.library.id;

    if (!this.library.isSampleLib){
      this.costCenterService.add(dto).subscribe(
        data => {
          dto.id = data.id;
          this.costCenterAdded(dto);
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

  // public for testing
  costCenterAdded(dto: CostCenterDto){
    let vm = CostCenterVM.fromDto(dto);
    this.library.costCenters.push(vm);
    
    this.costCenterIdAdded = vm.id;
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
  }
  
  maxCostCenterNameLength = CostCenterDto.constraints.name.maxLength;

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

  private async importTestData () {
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

  // public for testing; the function can be used to setup data
  createMockLibrary (libId: string) : LibraryDataVM {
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

    costType = new CostTypeVM();
    costType.id = "6";
    costType.order = 6;
    costType.code = "Subcontractor";
    costType.name = "Subcontractor";
    costType.displayNameConversion = "Productivity";
    costType.displayNameUnit = "Productivity Unit";
    costType.displayNameUnitCost = "Unit Cost";
    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "7";
    costType.order = 7;
    costType.code = "Other";
    costType.name = "Other";
    costType.displayNameUnitCost = "Unit Cost"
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

    library.enablePricing = true;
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
    item.id = "1";
    item.code = "0010";
    item.description = "4 inch concrete slab";
    item.takeoffUnit = "sqft";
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

    let count = 10;
    let breakpointHere = 1;

    for (let ix = 0; ix < count; ix++) {
      //second item
      item = new ItemVM();
      library.items.push(item);
      item.id = "" + (ix + 2);
      item.code = "00" + ((ix + 2) * 10);
      item.description = "Concrete slab finishing with id=" + (ix + 2);
      item.takeoffUnit = "sqft";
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

    //TODO remove this temp
    library.items.forEach(i => {
        library.costCenters.forEach(cc => {
            this.cloneCostsToCostCenter(i.costs, cc);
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
    cloneCostsToCostCenter(costs:  { [costTypeCode: string] : CostVM }, costCenter: CostCenterVM): { [costTypeCode: string] : CostVM }{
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

    // Filtering stuff
    toggleFilter() {
      this.showFilter = !this.showFilter;
    }
  
    updateSearchResult(result: any[]) {
      this.itemsContainerComponent.itemsFiltered(result);
    }

    private data1: FilterSource;
    // Since new ItemVM is added w/o costs, we need a "none" entry in cost types
    private costTypesWithNone: {id: string, name: string}[] = [];
    private static readonly noneCtId = "0";

    private setFilterSource(){
      // Library is loaded already
      this.data1 = new FilterSource();
      // May just use item codes now that they're unique in a library
      this.data1.source = this.library.items;
      this.data1.displayName = LocalizationManager.getElementText("Filter_Item_Code");
      this.data1.columnName = "code";
      // Use ItemVM.code as display
      this.data1.textName = "code";
      this.data1.filterFunc = CostLibraryComponent.filterByItemCode;
      this.data1.useCondition = true;
      this.data1.condition = new fc.NoneCondition();
      this.data1.isDataNullable = false;
      
      // Just use library's cost types for now, may get those in use
      this.costTypesWithNone.push({id: CostLibraryComponent.noneCtId, name: LocalizationManager.getElementText("CostType_Name_Blanks")});
      this.library.systemCostTypes.forEach(ct => {
        this.costTypesWithNone.push({id: ct.id, name: ct.name});
      });

      const data2 = new FilterSource();
      data2.source = this.costTypesWithNone;
      data2.displayName = LocalizationManager.getElementText("Filter_Cost_Category");
      data2.columnName = "costs";
      // Use CostType.name as display by default
      data2.filterFunc = CostLibraryComponent.filterByCostCategory;
      // Enable condition in future
  
      this.filterSource = [this.data1, data2];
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
      const values = change["values"];
      const fieldName = values ["fieldName"];
      
      if (fieldName == "id"){
        const item = change["item"];
        this.data1.addItem(item);

        // Since data1 uses library.items as its source, add the item to recordSrc backup
        if (this.data1.filterComponent && this.data1.filterComponent.originalRecordSrc){
          const target = this.data1.filterComponent.originalRecordSrc.firstOrDefault(rs => rs.id == item.id);
          if (!target)
              this.data1.filterComponent.originalRecordSrc.push(item);
        }
      } 
      else if (fieldName == "code"){
        const filter = this.data1.dispalySource.firstOrDefault(it => it.text === values["oldValue"]);
        if (filter) {
            filter.text = values["code"];
        }
      }
    }

    onItemDeleted(item: ItemVM){
      const filter = this.data1.dispalySource.firstOrDefault(f => f.text === item.code);
      if (filter){
        // Remove its filter
        this.data1.dispalySource.remove(filter);

        // Since data1 uses library.items as its source, remove the item from recordSrc backup
        if (this.data1.filterComponent && this.data1.filterComponent.originalRecordSrc){
          const target = this.data1.filterComponent.originalRecordSrc.firstOrDefault(rs => rs.id == item.id);
          if (target)
              this.data1.filterComponent.originalRecordSrc.remove(target);
        }
      }
    }

    // End Filtering stuff
}
