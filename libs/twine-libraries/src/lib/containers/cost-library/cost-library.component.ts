import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
// TODO: Add common to paths
import { LocalizationManager } from "../../common/localization/LocalizationManager"
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { CostDto } from 'apps/twineui/src/app/dto/cost';
import { CostLibrariesFacade } from '@hcworkspace/twine-persist';

//import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
//import { ItemDto } from 'apps/twineui/src/app/dto/item';
//import { CostDto } from 'apps/twineui/src/app/dto/cost';

import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { CostVM } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';

@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss']
})
export class CostLibraryComponent implements OnInit, OnDestroy {
  costLibraryId: string;
  private sub: any;
  private sub1: any;
  public library: LibraryDataDto;
  public library: LibraryDataVM;
  
  //TODO: these are for mock data, remove when get real data
  private costTypes: CostTypeVM[];
  private wbsTypes: WbsTypeVM[];

  // Tuple of [text, value]
  // TODO: Move back to CostLibraryLogic?
  readonly breadcrumbItems: [string, string][] = [];

  constructor(private route: ActivatedRoute) {
    this.library = this.createMockLibrary();
  }

  ngOnInit() {
    // Call it in case before VCL does
    if (this.costLibraryFacade.realService){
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
    }
    
    this.sub = this.route.params.subscribe(params => {
      this.costLibraryId = params['costLibraryId'];

      if (this.costLibraryId != "12345" && this.costLibraryFacade.realService) {
        // Load CL using twine-persist
        this.costLibraryFacade.getLibraryForSpreadsheet(this.costLibraryId);
      }
      else {
        this.library.id = this.costLibraryId;
        this.library.name = "Sample Cost Library";
        this.setBreadcrumbs(this.library.name);
      }
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
    if (this.sub1)
      this.sub1.unsubscribe();
  }

  private setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText("Generic_CostLibraries"), "/libraries"]);
    this.breadcrumbItems.push([libName, ""]);
  }

  // TODO: Call items component's
  private addItem()
  {
    let item = new ItemVM();
    item.id = "" + (this.library.items.length + 1);
    item.description = `Test Item ${Math.random()}`;
    item.takeoffUnit = "sqft";
    this.library.items.push(item);
    console.log("Added an item");
  }

  updateCostLibrary(){
    this.costLibraryFacade.updateCostLibrary(this.library);
  }

  private createMockLibrary () : LibraryDataVM
  {
    //TODO: get real library data
    var library = new LibraryDataVM;
    library.items = [];
    library.wbsTypes = [];
    library.name = "Sample Cost Library";

    //cost types
    this.costTypes = [];

    var costType = new CostTypeVM();
    costType.code = "Labor";
    costType.name = "Labour";
    this.costTypes.push(costType);

    costType = new CostTypeVM();
    costType.code = "Material";
    costType.name = "Material";
    this.costTypes.push(costType);

    //wbs types
    this.wbsTypes = [];

    var wbsType = new WbsTypeVM();
    wbsType.code = "Minor";
    wbsType.name = "Minor Section";
    this.wbsTypes.push(wbsType);

    wbsType = new WbsTypeVM();
    wbsType.code = "Location";
    wbsType.name = "Location";
    this.wbsTypes.push(wbsType);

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
    cost.costType = this.costTypes[0];
    cost.conversion = 0.1;
    cost.rate = 20;
    cost.unit = "hour";
    cost.unitCost = 2;
    item.costs[cost.costType.code] = cost;

    cost = new CostVM();
    cost.costType = this.costTypes[1];
    cost.conversion = 0.012345679012345678;
    cost.rate = 80;
    cost.unit = "cuyd";
    cost.unitCost = 2;
    item.costs[cost.costType.code] = cost;

    //first item wbses
    var wbs = new WbsVM();
    wbs.wbsType = this.wbsTypes[0];
    wbs.code = "021010";
    wbs.name = "Concrete Slab";
    item.wbses[wbs.wbsType.code] = wbs;

    wbs = new WbsVM();
    wbs.wbsType = this.wbsTypes[1];
    wbs.name = "Driveway";
    item.wbses[wbs.wbsType.code] = wbs;

    for (let ix = 0; ix < 100; ix++) {
      //second item
      item = new ItemVM();
      library.items.push(item);
      item.id = "" + (2 + ix);
      item.code = "0020";
      item.description = "Concrete slab finishing " + (ix + 1);
      item.takeoffUnit = "sqft";
      item.costs = {};
      item.wbses = {};
      
      //second item costs
      cost = new CostVM();
      cost.costType = this.costTypes[0];
      cost.conversion = 0.1;
      cost.rate = 20;
      cost.unit = "hour";
      cost.unitCost = 0.9876543209876543;
      item.costs[cost.costType.code] = cost;

      //second item wbses
      var wbs = new WbsVM();
      wbs.wbsType = this.wbsTypes[0];
      wbs.code = "021010";
      wbs.name = "Concrete Slab";
      item.wbses[wbs.wbsType.code] = wbs;

      wbs = new WbsVM();
      wbs.wbsType = this.wbsTypes[1];
      wbs.name = "Driveway";
      item.wbses[wbs.wbsType.code] = wbs;
    }

    return library;
  }
}
