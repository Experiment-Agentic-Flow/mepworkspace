/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import { NodeSolution, selectedItemCss } from '../util/element-model';
import * as fromQCState from '../+state/quick-connector-shell.reducer';
import * as fromQCShellAction from './../+state/quick-connector-shell.actions';

@Component({
  selector: 'hcworkspace-solution-list',
  templateUrl: './solution-list.component.html',
  styleUrls: ['./solution-list.component.scss']
})
export class SolutionListComponent implements OnInit {
  public showLoadingScreen: boolean;
  public solutions: NodeSolution[];
  public labelText = 'availableSolutions';
  public loadingMessage = 'loading';
  public noDataText = 'noDataToDisplay';
  selectedRowItem: any;

  constructor(
    private readonly solutionsStore: Store<fromQCState.SolutionsState>,
  ) {}

  ngOnInit() {
    this.solutionsStore.dispatch(fromQCShellAction.loadSolutions());
    this.solutionsStore
      .pipe(select(fromQCState.getShowLoadingScreen))
      .subscribe(value => (this.showLoadingScreen = value));
    this.solutionsStore
      .pipe(select(fromQCState.getSolutions))
      .subscribe(value => (this.solutions = value));
  }

  selectItem(event: any) {
    if (this.selectedRowItem && event.rowElement === this.selectedRowItem) {
      this.selectedRowItem.classList.remove(selectedItemCss);
      this.selectedRowItem = undefined;
    } else {
      if (this.selectedRowItem) {
        this.selectedRowItem.classList.remove(selectedItemCss);
      }
      this.selectedRowItem = event.rowElement;
      this.selectedRowItem.classList.add(selectedItemCss);
    }
    this.solutionsStore.dispatch(
      fromQCShellAction.selectSolution({
        selectedSolution: this.selectedRowItem ? event.data : null
      })
    );
  }
}
