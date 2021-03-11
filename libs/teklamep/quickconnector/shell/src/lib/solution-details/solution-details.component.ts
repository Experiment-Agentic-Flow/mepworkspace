/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import { NodeSolution } from '../util/element-model';
import * as fromQCState from '../+state/quick-connector-shell.reducer';

@Component({
  selector: 'hcworkspace-solution-details',
  templateUrl: './solution-details.component.html',
  styleUrls: ['./solution-details.component.scss']
})
export class SolutionDetailsComponent implements OnInit {
  selectedSolutionLabel = 'selectedSolution';
  selectSolutionLabel = 'selectSolution';
  selectedSolution: NodeSolution;

  constructor(private readonly solutionStore: Store<fromQCState.SolutionsState>) { }

  ngOnInit(): void {
    this.solutionStore
    .pipe(select(fromQCState.getSelectedSolution))
    .subscribe(selectedSolution => {
      this.selectedSolution = selectedSolution;
    });
  }
}
