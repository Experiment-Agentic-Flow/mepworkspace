import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BranchSearchGridConfig } from './configuration/branch-search-grid-config';
import { BranchSearchGridColumnDefinition } from './configuration/branch-search-grid-column-definition';
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, Subject, takeUntil } from 'rxjs';
import { BranchSearchTranslocoLoadService } from '../services/branch-search-transloco-load.service';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-branch-search-grid',
  templateUrl: './branch-search-grid.component.html',
  styleUrls: ['./branch-search-grid.component.scss'],
  providers: [BranchSearchGridConfig, BranchSearchGridColumnDefinition],
  standalone: false
})
export class BranchSearchGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  private unsubscribe$ = new Subject<void>();

  isLoading = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;

  constructor(
    private stateService: StateService,
    private gridConfig: BranchSearchGridConfig,
    private branchSearchTranslocoLoadService: BranchSearchTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.branchSearchTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupDataSource();
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();

    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.pager.visible = true;
  }

  setupDataSource() {
    //this.isLoading = true;

    this.stateService.companySearchResults$.pipe(takeUntil(this.unsubscribe$), filter(result => !!result)).subscribe((result) => {
      this.gridOptions.dataSource = result.items || [];
      this.isLoading = false;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}