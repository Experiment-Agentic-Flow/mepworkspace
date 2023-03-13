/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AfterContentInit, AfterViewChecked, AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Store, select } from '@ngrx/store';

import { NodeSolution, selectedItemCss } from '../util/element-model';
import * as fromQCState from '../+state/quick-connector-shell.reducer';
import * as fromQCShellAction from './../+state/quick-connector-shell.actions';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { DxDataGridComponent } from 'devextreme-angular';


@Component({
  selector: 'hcworkspace-solution-list',
  templateUrl: './solution-list.component.html',
  styleUrls: ['./solution-list.component.scss'],
})
export class SolutionListComponent implements OnInit {
  @ViewChild(DxDataGridComponent, { static: false }) grid: DxDataGridComponent;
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
  ) { }
 
  ngOnInit() {
    this.solutionsStore.dispatch(fromQCShellAction.loadSolutions());
    this.solutionsStore
      .pipe(select(fromQCState.getShowLoadingScreen))
      .subscribe((value) => {
        this.showLoadingScreen = value
        if(this.showLoadingScreen == false){
         
        }
      });
    this.solutionsStore.pipe(select(fromQCState.getSolutionsWithDescriptions)).subscribe((value) => {
      this.solutions = value;
      //Hide the loading wrapper if there are no descriptions to load (DirectConnection)
      if (this.solutions.length == 1) {
        if (this.solutions[0].uniqueArticleData[0].count == 0) {
          this.solutionsStore.dispatch(fromQCShellAction.retrievingSolutionsShowLoadingScreen({ showRetrievingSolutionsLoading: false }))
        }
      }
    });
  }

  /**
   * Preselect element in UI for Edit Mode
   * @param event:any
   */
  preselectSolution() {
    let editProductIndex = this.grid.instance.getRowIndexByKey(this.solutions[0]);
    const preselectedRow = this.grid.instance.getRowElement(editProductIndex);
    let preselectRowData = null;
    const items = this.grid.instance.getDataSource().items();

    if (items.length > editProductIndex) {
      preselectRowData = items[editProductIndex];
    }

    if (!preselectedRow || !preselectedRow[0]) {
      return;
    }

    // add selectedItemCss class for preselect row
    this.selectedRowItem = preselectedRow[0];
    this.selectedRowItem.classList.add(selectedItemCss);
      this.solutionsStore.dispatch(
        fromQCShellAction.selectSolution({
          selectedSolution: preselectRowData
        })
      );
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
    this.preselectSolution();
  }
}
