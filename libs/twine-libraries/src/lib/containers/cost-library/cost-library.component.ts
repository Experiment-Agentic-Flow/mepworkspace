import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
// TODO: Add common to paths
import { LocalizationManager } from "../../common/localization/LocalizationManager"
import { CostLibrariesFacade, CostLibraryItemsFacade } from '@hcworkspace/twine-persist';

import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { CostVM } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { forEach } from '@angular/router/src/utils/collection';

@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss']
})
export class CostLibraryComponent implements OnInit, OnDestroy {
  costLibraryId: string;
  private sub: any;
  private sub1: any;
  private itemsub: any;
  public library: LibraryDataVM;

  // Tuple of [text, value]
  // TODO: Move back to CostLibraryLogic?
  readonly breadcrumbItems: [string, string][] = [];

  // Or use CL svc client instead of facade
  constructor(
    private route: ActivatedRoute, 
    private costLibraryFacade: CostLibrariesFacade,
    private costLibraryItemsFacade: CostLibraryItemsFacade,
    private costLibraryService: CostLibraryService,
    private costLibraryItemService: CostLibraryItemService) {
    //this.library = this.createMockLibrary();
    this.library = new LibraryDataVM();
  }

  ngOnInit() {
    // Call it in case before VCL does
    /*if (this.costLibraryFacade.realService){
      // TODO: How do I check if libs aren't loaded?
      this.costLibraryFacade.loadAll();

      this.sub1 = this.costLibraryFacade.selectedSpreadsheet$.subscribe(data => {
        if (data){
          console.log("Got SP", data);
          this.library.name = data.name;
          this.library.id = data.id;
          // TODO: Others

          this.setBreadcrumbs(this.library.name);
        }
      });
    }*/
    
    /*this.sub = this.route.params.subscribe(params => {
      let costLibraryId = params['costLibraryId'];

      if (costLibraryId != "12345" && this.costLibraryFacade.realService) {
        // Load CL using twine-persist
        this.costLibraryFacade.getLibraryForSpreadsheet(costLibraryId);
      }
      else {
        this.library.id = costLibraryId;
        this.library.name = "Sample Cost Library";
        this.setBreadcrumbs(this.library.name);
      }
    });*/

    this.sub = this.route.params.subscribe(params => {
      let costLibraryId = params['costLibraryId'];
      //console.log("costLibraryId=" + costLibraryId);

      this.costLibraryService.getLibraryForSpreadsheet(costLibraryId).subscribe(data => {
        let dto = data as LibraryDataDto;
        // TODO: Comment out or moreve these logs
        //console.log("dto", dto);
        this.costLibraryId = dto.id;
        this.mapLibraryDtoToVM(dto);
        //console.log("library", this.library);
      });
    });
  }

  ngOnDestroy() {
    if (this.sub)
      this.sub.unsubscribe();
    if (this.sub1)
      this.sub1.unsubscribe();
  }

  mapLibraryDtoToVM(dto: LibraryDataDto) {
    // TODO: Reset library
    let vm = this.library;

    vm.id = dto.id;
    vm.name = dto.name;
    vm.notes = dto.notes;

    //TODO: get or map these
    //vm.costCenters = 
    //vm.systemCostTypes = 
    //vm.systemWbsTypes = 
    //vm.systemWbses = 
    //vm.wbsTypes = 

    this.library.items = [];
    dto.items.forEach(itemdto => {
      let itemvm = new ItemVM();
      this.mapItemDtoToVM(itemdto, itemvm);
      this.library.items.push(itemvm);
    });
  }

  mapItemDtoToVM(dto: ItemDto, vm: ItemVM) {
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

    //TODO: map these also
    //vm.costs
    //vm.wbses
}

  private setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText("Generic_CostLibraries"), "/libraries"]);
    this.breadcrumbItems.push([libName, ""]);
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

  private addItem()
  {
    let item = new ItemDto();
    item.description = `Test Item ${Math.random()}`;
    item.takeoffUnit = "each";
    item.libraryId = this.library.id;

    //this.costLibraryItemsFacade.createCostLibraryItem(item);
    //console.log("created a new item " + item.id);

    this.costLibraryItemService.createCostLibraryItem(item).subscribe(data => {
      let dto = data as ItemDto;
      let vm = new ItemVM();
      this.mapItemDtoToVM(dto, vm);
      this.library.items.push(vm);
      this.library = this.duplicateLibrary(this.library);
    });
}

  private createMockLibrary () : LibraryDataVM
  {
    //TODO: get real library data
    var library = new LibraryDataVM;
    library.items = [];
    library.wbsTypes = [];
    library.systemWbsTypes = [];
    library.systemWbses = [];
    library.systemCostTypes = [];
    library.name = "Sample Cost Library";

    //cost types
    var costType = new CostTypeVM();
    costType.code = "Labor";
    costType.name = "Labour";
    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.code = "Material";
    costType.name = "Material";
    library.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.code = "Equip";
    costType.name = "Equipment";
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

    library.wbsTypes.sort((wt1: WbsTypeVM, wt2: WbsTypeVM) => wt1.order - wt2.order);

    //system wbses (wbs items)
    var div = new WbsVM();
    div.wbsType = library.systemWbsTypes[1];
    div.code = "03";
    div.name = "Concrete";
    library.systemWbses.push(div);

    var maj = new WbsVM();
    maj.wbsType = library.systemWbsTypes[2];
    maj.code = "0301";
    maj.name = "Concrete Cast In Place";
    maj.parent = div;
    library.systemWbses.push(maj);

    var min1 = new WbsVM();
    min1.wbsType = library.systemWbsTypes[3];
    min1.code = "030101";
    min1.name = "Concrete Material";
    min1.parent = maj;
    library.systemWbses.push(min1);

    var min2 = new WbsVM();
    min2.wbsType = library.systemWbsTypes[3];
    min2.code = "030102";
    min2.name = "Concrete Finishing";
    min2.parent = maj;
    library.systemWbses.push(min2);

    var jc = new WbsVM();
    jc.wbsType = library.systemWbsTypes[5];
    jc.code = "03.100";
    jc.name = "Concrete Flatwork";
    library.systemWbses.push(jc);

    var acct1 = new WbsVM();
    acct1.wbsType = library.systemWbsTypes[6];
    acct1.code = "111222";
    acct1.name = "Self Perform Concrete Work";
    library.systemWbses.push(acct1);

    var acct2 = new WbsVM();
    acct2.wbsType = library.systemWbsTypes[6];
    acct2.code = "111333";
    acct2.name = "Self Perform Coordinated Concrete Work";
    library.systemWbses.push(acct2);

    var wbs8 = new WbsVM();
    wbs8.wbsType = library.systemWbsTypes[7];
    wbs8.code = "10";
    wbs8.name = "Subcontracted work";
    library.systemWbses.push(wbs8);

    var wbs9 = new WbsVM();
    wbs9.wbsType = library.systemWbsTypes[8];
    wbs9.code = "AA";
    wbs9.name = "Insured";
    library.systemWbses.push(wbs9);

    //first item
    var item = new ItemVM();
    library.items.push(item);
    item.id = "1";
    item.code = "0010";
    item.description = "4 inch concrete slab";
    item.takeoffUnit = "sqft";
    item.costs = {};
    item.wbses = {};

    //first item costs
    var cost = new CostVM();
    cost.costType = library.systemCostTypes[0];
    cost.conversion = 0.1;
    cost.rate = 20;
    cost.unit = "hour";
    cost.unitCost = 2;
    item.costs[cost.costType.code] = cost;

    cost = new CostVM();
    cost.costType = library.systemCostTypes[1];
    cost.conversion = 0.012345679012345678;
    cost.rate = 80;
    cost.unit = "cuyd";
    cost.unitCost = 2;
    item.costs[cost.costType.code] = cost;

    //first item wbses
    item.wbses[minorWbsType.code] = min1;
    item.wbses[jobCostWbsType.code] = jc;
    item.wbses[acctWbsType.code] = acct1;
    item.wbses[wbs8WbsType.code] = wbs8;
    item.wbses[wbs9WbsType.code] = wbs9;

    for (let ix = 0; ix < 50000; ix++) {
      //second item
      item = new ItemVM();
      library.items.push(item);
      item.id = "" + (ix + 2);
      item.code = "00" + ((ix + 2) * 10);
      item.description = "Concrete slab finishing " + (ix + 1);
      item.takeoffUnit = "sqft";
      item.costs = {};
      item.wbses = {};
      
      //second item costs
      cost = new CostVM();
      cost.costType = library.systemCostTypes[0];
      cost.conversion = 0.1;
      cost.rate = 20;
      cost.unit = "hour";
      cost.unitCost = 0.9876543209876543;
      item.costs[cost.costType.code] = cost;

      //second item wbses
      item.wbses[minorWbsType.code] = min2;
      item.wbses[jobCostWbsType.code] = jc;
      item.wbses[acctWbsType.code] = acct1;
      item.wbses[wbs8WbsType.code] = wbs8;
      item.wbses[wbs9WbsType.code] = wbs9;
    }

    return library;
  }
}
