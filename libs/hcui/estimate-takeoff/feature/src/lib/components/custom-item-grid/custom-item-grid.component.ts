import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { StateService } from '../../application-services/state.service';
import { takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'mep-custom-item-grid',
  templateUrl: './custom-item-grid.component.html',
  styleUrls: ['./custom-item-grid.component.scss']
})
export class CustomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  isAlive = true;
  @Input() dataSource: DataSource;

  constructor(
    private customItemGridConfigFactory: CustomItemGridConfigFactory,
    private stateService: StateService,
  ) {
      this.stateService.contentViewType$
        .pipe(takeWhile(() => this.isAlive))
        .subscribe(viewType => (this.gridOptions = this.customItemGridConfigFactory.getGridOptions(viewType)));

        this.gridOptions.editing.mode = 'cell';
        this.gridOptions.scrolling.showScrollbar = 'onHover';
        this.gridOptions.remoteOperations = true;
    }

  ngOnInit() {
    this.gridOptions.dataSource = this.dataSource;
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
