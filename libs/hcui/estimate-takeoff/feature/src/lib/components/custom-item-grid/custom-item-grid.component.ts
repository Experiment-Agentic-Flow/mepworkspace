import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { StateService } from '../../application-services/state.service';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-custom-item-grid',
  templateUrl: './custom-item-grid.component.html',
  styleUrls: ['./custom-item-grid.component.scss']
})
export class CustomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  isAlive = true;

  constructor(private customItemGridConfigFactory: CustomItemGridConfigFactory, stateService: StateService) {
    stateService.contentViewType$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(viewType => (this.gridOptions = this.customItemGridConfigFactory.getGridOptions(viewType)));
  }
  ngOnInit() {}

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
