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

  // Tuple of [text, value]
  // TODO: Move back to CostLibraryLogic?
  readonly breadcrumbItems: [string, string][] = [];

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
      this.costLibraryId = +params['costLibraryId']; // (+) converts string 'id' to a number

      // TODO: Use right lib name
      this.setBreadcrumbs(`Cost library ${this.costLibraryId}`);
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
