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
    if (!this.costLibraryFacade.realService){
      this.newCostLibraries = localStorage.getItem(CostLibraryCreationComponentConsts.key);
    }      
    else{
      this.newCostLibraries = this.costLibraryFacade.allCostlibraries$;
      this.costLibraryFacade.loadAll();
    }
  }

  ngOnDestroy() {
    if (!this.costLibraryFacade.realService)
      localStorage.removeItem(CostLibraryCreationComponentConsts.key);
  }

  deleteLibrary(name: string, id: string) {
    /*const result = confirm(
      'Are you sure you want to delete the cost library' + name + '?'
    );
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.costLibraryFacade.deleteEstimate(id);
      }
    });*/
    this.costLibraryFacade.deleteCostLibrary(id);
  }
}
