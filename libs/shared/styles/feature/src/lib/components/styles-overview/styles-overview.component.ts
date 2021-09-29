import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';

@Component({
  selector: 'mep-styles-overview',
  templateUrl: './styles-overview.component.html',
  styleUrls: ['./styles-overview.component.scss']
})
export class StylesOverviewComponent implements OnInit {
  alive = true;
  gridOptions: MEPGridOptions;
  isStylesLoaded$: Observable<boolean>;
  constructor(private stylesFacade: StylesFacade, private stylesGridConfig: StylesOverviewGridConfig) {
    this.configureGridOptions();
  }

  ngOnInit(): void {
    this.isStylesLoaded$ = this.stylesFacade.isStylesLoaded$;
    this.stylesFacade.loadStyles();
    this.stylesFacade.styles$.pipe(takeWhile(() => this.alive)).subscribe(allStyles => {
      this.gridOptions.dataSource = allStyles
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.stylesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
