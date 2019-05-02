import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
// TODO: Add common to paths
import { LocalizationManager } from "../../common/localization/LocalizationManager"
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { CostDto } from 'apps/twineui/src/app/dto/cost';
import { CostLibrariesFacade } from '@hcworkspace/twine-persist';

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

  // Tuple of [text, value]
  // TODO: Move back to CostLibraryLogic?
  readonly breadcrumbItems: [string, string][] = [];

  constructor(private route: ActivatedRoute, private costLibraryFacade: CostLibrariesFacade) {

    //TODO: get real library data
    this.library = new LibraryDataDto;
    this.library.items = [];
    this.library.name = "Sample Cost Library";

    var item = new ItemDto();
    item.id = "1";
    item.description = "4 inch concrete slab";
    item.takeoffUnit = "sqft";
    item.costs = {};

    var cost = new CostDto();
    cost.conversion = 0.1;
    cost.rate = 20;
    cost.unit = "hour";
    cost.unitCost = 2;
    item.costs["Labor"] = cost;

    cost = new CostDto();
    cost.conversion = 0.012345679012345678;
    cost.rate = 80;
    cost.unit = "cuyd";
    cost.unitCost = 2;
    item.costs["Material"] = cost;

    this.library.items.push(item);

    item = new ItemDto();
    item.id = "2";
    item.description = "Concrete slab finishing";
    item.takeoffUnit = "sqft";
    item.costs = {};
    
    cost = new CostDto();
    cost.conversion = 0.1;
    cost.rate = 20;
    cost.unit = "hour";
    cost.unitCost = 0.9876543209876543;
    item.costs["Labor"] = cost;

    this.library.items.push(item);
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
    let item = new ItemDto();
    item.libraryId = this.library.id;
    item.description = "new item";  // TODO: I18N
    item.takeoffUnit = "each";
    this.library.items.push(item);
  }

  updateCostLibrary(){
    this.costLibraryFacade.updateCostLibrary(this.library);
  }
}
