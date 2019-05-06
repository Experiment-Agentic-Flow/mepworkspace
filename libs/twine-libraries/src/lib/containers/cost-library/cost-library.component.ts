import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
// TODO: Add common to paths
import { LocalizationManager } from "../../common/localization/LocalizationManager"
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { CostVM } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';

@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss']
})
export class CostLibraryComponent implements OnInit, OnDestroy {
  costLibraryId: number;
  private sub: any;
  public library: LibraryDataVM;
  public systemCostTypes: CostTypeVM[];

  // Tuple of [text, value]
  // TODO: Move back to CostLibraryLogic?
  readonly breadcrumbItems: [string, string][] = [];

  constructor(private route: ActivatedRoute) {

    //TODO: get real library data
    this.library = new LibraryDataVM();
    this.library.items = [];
    this.library.name = "Sample Cost Library";

    //cost types
    this.systemCostTypes = [];

    let costType = new CostTypeVM();
    costType.id = "1";
    costType.order = 1;
    costType.code = "Labor";
    costType.name = "Labour";
    this.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "2";
    costType.order = 2;
    costType.code = "Material";
    costType.name = "Material";
    this.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "3";
    costType.order = 3;
    costType.code = "Equipment";
    costType.name = "Equipment";
    this.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "4";
    costType.order = 4;
    costType.code = "Subcontractor";
    costType.name = "Subcontractor";
    this.systemCostTypes.push(costType);

    costType = new CostTypeVM();
    costType.id = "5";
    costType.order = 5;
    costType.code = "Other";
    costType.name = "Other";
    this.systemCostTypes.push(costType);

    //wbs types
    this.library.wbsTypes = [];

    let wbsType = new WbsTypeVM();
    wbsType.code = "Minor";
    wbsType.name = "Minor Section";
    wbsType.order = 1;
    wbsType.wbses = [];
    this.library.wbsTypes.push(wbsType);

    wbsType = new WbsTypeVM();
    wbsType.code = "Location";
    wbsType.name = "Location";
    wbsType.order = 2;
    wbsType.wbses = [];
    this.library.wbsTypes.push(wbsType);

    wbsType = new WbsTypeVM();
    wbsType.code = "JobCostCat";
    wbsType.name = "Job Cost Category";
    wbsType.order = 3;
    wbsType.wbses = [];
    wbsType.isJobCostCategory = true;
    this.library.wbsTypes.push(wbsType);

    this.library.costCenters = [];

    let costCenter = new CostCenterVM();
    costCenter.id = "1";
    costCenter.order = 1;
    costCenter.name = "East";
    this.library.costCenters.push(costCenter);

    costCenter = new CostCenterVM();
    costCenter.id = "2";
    costCenter.order = 3;
    costCenter.name = "Central";
    this.library.costCenters.push(costCenter);

    //first item
    let item = new ItemVM();
    this.library.items.push(item);
    item.id = "1";
    item.code = "0010";
    item.description = "4 inch concrete slab";
    item.takeoffUnit = "sqft";
    item.formulaId = "1";
    item.costs = {};
    item.wbses = {};
    item.costCenters = {};

    //first item costs
    let cost = new CostVM();
    cost.costType = this.systemCostTypes[0];
    cost.conversion = 0.1;
    cost.rate = 20;
    cost.unit = "hour";
    cost.unitCost = 2;
    
    cost.costCenter = this.library.costCenters[0];
    item.costs[cost.costType.code] = cost;
  
    cost = new CostVM();
    cost.costType = this.systemCostTypes[1];
    cost.conversion = 0.012345679012345678;
    cost.rate = 80;
    cost.unit = "cuyd";
    cost.unitCost = 2;
    cost.costCenter = this.library.costCenters[0];
    item.costs[cost.costType.code] = cost;

    wbsType = this.library.wbsTypes[0];  

    //first item wbses
    let wbs = new WbsVM();
    wbs.wbsType = wbsType;
    wbs.code = "021010";
    wbs.name = "Concrete Slab";
    item.wbses[wbsType.code] = wbs;
    wbsType.wbses.push(wbs);

    wbsType = this.library.wbsTypes[1];

    wbs = new WbsVM();
    wbs.wbsType = wbsType;
    wbs.name = "Driveway";
    item.wbses[wbsType.code] = wbs;
    wbsType.wbses.push(wbs);

    wbsType = this.library.wbsTypes[2];

    wbs = new WbsVM();
    wbs.wbsType = wbsType;
    wbs.id = "";
    wbs.code = "";
    wbs.name = "";
    wbsType.wbses.push(wbs);

    wbs = new WbsVM();
    wbs.wbsType = wbsType;
    wbs.id = "JCC1";
    wbs.code = "JCC 1";
    wbs.name = "JCC 1";
    wbsType.wbses.push(wbs);

    wbs = new WbsVM();
    wbs.wbsType = wbsType;
    wbs.id = "JCC2";
    wbs.code = "JCC 2";
    wbs.name = "JCC 2";
    wbsType.wbses.push(wbs);

    //second item
    item = new ItemVM();
    this.library.items.push(item);
    item.id = "2";
    item.code = "0020";
    item.description = "Concrete slab finishing";
    item.takeoffUnit = "sqft";
    item.formulaId = "1";
    item.costs = {};
    item.wbses = {};
    item.costCenters = {};
 
    //second item costs
    cost = new CostVM();
    cost.costType = this.systemCostTypes[0];
    cost.conversion = 0.1;
    cost.rate = 20;
    cost.unit = "hour";
    cost.unitCost = 0.9876543209876543;
    item.costs[cost.costType.code] = cost;

    //second item wbses
    wbs = new WbsVM();
    wbs.wbsType = this.library.wbsTypes[0];
    wbs.code = "021010";
    wbs.name = "Concrete Slab";
    item.wbses[wbs.wbsType.code] = wbs;

    wbs = new WbsVM();
    wbs.wbsType = this.library.wbsTypes[1];
    wbs.name = "Driveway";
    item.wbses[wbs.wbsType.code] = wbs;
    }

  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
      this.costLibraryId = +params['costLibraryId']; // (+) converts string 'id' to a number

      // TODO: Load CL using twine-persist
      this.library.id = this.costLibraryId.toString();
      this.setBreadcrumbs(this.library.name);
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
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
    item.libraryId = this.library.id;
    item.description = "new item";  // TODO: I18N
    item.takeoffUnit = "each";
    this.library.items.push(item);
  }
}
