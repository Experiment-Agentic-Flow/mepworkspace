/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import { NodeSolution, selectedItemCss } from '../util/element-model';
import * as fromQCState from '../+state/quick-connector-shell.reducer';
import * as fromQCShellAction from './../+state/quick-connector-shell.actions';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { TranslocoService } from '@ngneat/transloco';


@Component({
  selector: 'hcworkspace-solution-list',
  templateUrl: './solution-list.component.html',
  styleUrls: ['./solution-list.component.scss'],
})
export class SolutionListComponent implements OnInit {
  public showLoadingScreen: boolean;
  public solutions: NodeSolution[];
  public labelText = 'availableSolutions';
  public loadingMessage = 'loading';
  public noDataText = 'noDataToDisplay';
  public scrollCounter = 0;
  selectedRowItem: any;

  constructor(
    private readonly solutionsStore: Store<fromQCState.SolutionsState>,
    private readonly aptrinsicService: AptrinsicService,
    private translocoService: TranslocoService
  ) { }

  ngOnInit() {
    this.solutionsStore.dispatch(fromQCShellAction.loadSolutions());
    this.solutionsStore
      .pipe(select(fromQCState.getShowLoadingScreen))
      .subscribe((value) => {
        console.log('Changed Loading screen value ' + value);
        this.showLoadingScreen = value});
    this.solutionsStore.pipe(select(fromQCState.getSolutions)).subscribe((value) => {
      this.solutions = value;
      console.log('Solutions: ');
      console.log(this.solutions);
      //Hide the loading wrapper if there are no descriptions to load (DirectConnection)
      if (this.solutions.length == 1) {
        console.log('Hide wrapper - 1 connection');
        if (this.solutions[0].uniqueArticleData[0].descriptionToDisplay == this.translocoService.translate('directConnection')) {
          console.log(this.solutions[0].uniqueArticleData[0].descriptionToDisplay);
          console.log(this.translocoService.translate('directConnection'));
          console.log('dispatch - hide loading wrapper');
          this.solutionsStore.dispatch(fromQCShellAction.retrievingSolutionsShowLoadingScreen({ showRetrievingSolutionsLoading: false }))
        }
      }
    });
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
      if (event.data) {
        const trackDetails = {
          [AptrinsicConstants.option]: AptrinsicConstants.optionIndex(
            event.rowElement.sectionRowIndex + 1,
            this.solutions.length
          ),
          ...AptrinsicConstants.optionList(event.data.uniqueArticleData),
        };
        this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectOption, trackDetails);
      }
    }
    this.solutionsStore.dispatch(
      fromQCShellAction.selectSolution({
        selectedSolution: this.selectedRowItem ? event.data : null,
      })
    );
  }

  /**
   * function called when scrolling for the first time
   */
  onScroll() {
    if (this.scrollCounter === 1) {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.scrolledDown, {});
      this.scrollCounter++;
    }
  }

  /**
   * function called when content is shown in dataGrid
   */
  onContentReady() {
    if (this.scrollCounter < 1) {
      this.scrollCounter++;
    }
  }
}
