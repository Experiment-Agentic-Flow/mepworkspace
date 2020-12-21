import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ContentViewType, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { TakeoffGridConfigFactory } from './configuration/takeoff-grid-config-factory';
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
  currentViewType: ContentViewType;
  currentCurrencySymbol: string;
  isAlive = true;

  constructor(private takeoffGridConfigFactory: TakeoffGridConfigFactory, stateService: StateService) {
    stateService.contentViewType$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(viewType => (this.currentViewType = viewType));
    stateService.currencySymbol$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(viewType => (this.currentCurrencySymbol = viewType));
  }
  ngOnInit() {
    this.gridOptions = this.takeoffGridConfigFactory.getGridOptions(this.currentViewType);
    this.gridOptions.currencySymbol = this.currentCurrencySymbol;
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
