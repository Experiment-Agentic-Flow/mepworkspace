import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
// TODO: Add common to paths
import { LocalizationManager } from "../../common/localization/LocalizationManager"

@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss']
})
export class CostLibraryComponent implements OnInit, OnDestroy {
  costLibraryId: number;
  private sub: any;
  public items: LibraryItem[] = [];

  // Tuple of [text, value]
  // TODO: Move back to CostLibraryLogic?
  readonly breadcrumbItems: [string, string][] = [];

  constructor(private route: ActivatedRoute) {

    //TODO: get real items
    this.items.push(new LibraryItem(1, "what the"));
    this.items.push(new LibraryItem(2, "what the duce"));
  }

  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
      this.costLibraryId = +params['costLibraryId']; // (+) converts string 'id' to a number

      // TODO: Load CL using twine-persist
      let cl = {
        id: this.costLibraryId,
        name: "Sample Cost Library"
      };
      this.setBreadcrumbs(cl.name);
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
}

// TODO: Use real ones
export class LibraryItem {
  constructor(public id: number = 0, public description: string = "test item") {
  }
  public costs = {};
  public wbses = {};
}
