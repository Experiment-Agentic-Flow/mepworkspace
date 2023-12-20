/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Component, Inject, OnInit, Type } from '@angular/core';
import { Store } from '@ngrx/store';
import { GetTreeViewRootDirectory, InitializeRootPath } from '../../+state/toolbelt.actions';
import { CurateSearchComponent } from './curate-search/curate-search.component';
import { FittingTreeViewComponent } from './fitting-tree-view/fitting-tree-view.component';
import { SysqueTabModel } from 'libs/sysque/shared/ui/src/lib/models/sysque-tab-model';
import { ADD_FITTING_TAB_FACADE_TOKEN, IAddFittingTabFacade } from '@hcworkspace/sysque/toolbelt/data-access';

@Component({
  selector: 'hcworkspace-add-fitting-tab',
  templateUrl: './add-fitting-tab.component.html',
  styleUrls: ['./add-fitting-tab.component.scss'],
})
export class AddFittingTabComponent implements OnInit {
  constructor(private store: Store, @Inject(ADD_FITTING_TAB_FACADE_TOKEN) private addFittingTabFacade: IAddFittingTabFacade) {}
  ngOnInit(): void {
    this.addFittingTabFacade.initializeRootPath();
    this.addFittingTabFacade.getTreeViewRootDirectory();
    
  }
  content:SysqueTabModel[] = [
    {
      component: CurateSearchComponent,
      name: 'Curate Search',
      inputs: null,
    },
    {
      component: FittingTreeViewComponent,
      inputs:null,
      name: 'Tree View',
    },
  ] 
}