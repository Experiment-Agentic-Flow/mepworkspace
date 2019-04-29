import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CostLibraryCreationComponentConsts } from '../components/costlibraries/create/create.component';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  newCostLibraries = null;


  constructor(private router: Router) { }

  ngOnInit() {
    this.newCostLibraries = localStorage.getItem(CostLibraryCreationComponentConsts.key);

  }
  ngOnDestroy() {
    localStorage.removeItem(CostLibraryCreationComponentConsts.key);
  }

}
