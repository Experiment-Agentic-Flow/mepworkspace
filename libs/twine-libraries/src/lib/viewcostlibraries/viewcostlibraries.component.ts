import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CostLibraryCreationComponentConsts } from '../components/costlibraries/create/create.component';
import { CostLibrariesFacade } from '@hcworkspace/twine-persist';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  newCostLibraries = null;

  constructor(private router: Router, private costLibraryFacade: CostLibrariesFacade) { }

  ngOnInit() {
    // Needed?
    localStorage.getItem(CostLibraryCreationComponentConsts.key);

    this.newCostLibraries = this.costLibraryFacade.allCostlibraries$;
    this.costLibraryFacade.loadAll();
  }

  ngOnDestroy() {
    localStorage.removeItem(CostLibraryCreationComponentConsts.key);
  }
}
