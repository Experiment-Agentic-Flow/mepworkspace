import { Component, OnInit, ViewChild } from '@angular/core';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { MEPGridComponent,MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ScalesGridConfig } from './configuration/scales-grid.config';
import { Observable } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-scales',
  templateUrl: './scales.component.html',
  styleUrls: ['./scales.component.scss']
})
export class ScalesComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  alive = true;
  gridOptions: MEPGridOptions;
  isScalesLoading$:Observable<boolean>;
  constructor(private ScalesFacade:ScalesFacade, private scalesGridConfig: ScalesGridConfig,  private translocoService: TranslocoService) {
    this.configureGridOptions();
   }

  ngOnInit(): void {
    this.isScalesLoading$=this.ScalesFacade.isScalesLoading$
    this.ScalesFacade.loadScales();
    this.ScalesFacade.scales$.pipe(takeWhile(() => this.alive)).subscribe(scalesData => {
      this.gridOptions.dataSource = scalesData;
    });
    }

  private configureGridOptions() {
    this.gridOptions = this.scalesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode="single"
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    }

}