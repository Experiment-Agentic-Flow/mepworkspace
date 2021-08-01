import { Component, OnInit, ViewChild } from '@angular/core';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';
import { Observable, of } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

import { Scale } from '@hcworkspace/data-models/estimate-models';
@Component({
  selector: 'mep-scales-settings',
  templateUrl: './scales-settings.component.html',
  styleUrls: ['./scales-settings.component.scss']
})
export class ScalesSettingsComponent implements OnInit {
  alive = true;
  gridOptions: MEPGridOptions;
  isScalesLoaded$: Observable<boolean>;
  isScalesLoading$: Observable<boolean>;
  isScaleSaving$: Observable<boolean>;
  isPopupVisible$: Observable<boolean>;
  isCreateScalePopupVisible$: Observable<boolean>;

  constructor(
    private scalesFacade: ScalesFacade,
    private scalesGridConfig: ScalesSettingsGridConfig,
    private translocoService: TranslocoService
  ) {
    this.configureGridOptions();
 }

  ngOnInit(): void {
    this.isScalesLoaded$ = this.scalesFacade.isScalesLoaded$;
    this.isScaleSaving$ = this.scalesFacade.isSavingScale$;
    this.isPopupVisible$ = this.scalesFacade.isPopupVisible$;
    this.scalesFacade.scales$.pipe(takeWhile(() => this.alive)).subscribe(scalesData => {
     this.gridOptions.dataSource = scalesData;
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.scalesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual',
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.paging.enabled = true;
    this.gridOptions.paging.pageSize = 25;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('scalesFeature.scalesList.search'),
    };
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
  }

  onToolbarPreparing(e) {
    const items: [{ location: string; template: string; text?: string; onClick?: () =>{}, disableItem$?: Observable<boolean>, tooltipText?: string, name?: string }] = e.toolbarOptions.items;
    const index = items.findIndex(item => item.name === 'searchPanel');
    items[index].location = 'before';

    items.unshift(
        {
          location: 'after',
          template: 'createAction',
          text: this.translocoService.translate('scalesFeature.newScales.createScale'),
          onClick: this.createScale.bind(this)
        },
        {
        location: 'after',
        template: 'deleteAction',
        disableItem$: of(true),
        tooltipText: this.translocoService.translate('deleteButton')
      });
  }

  onScaleCreated(scale){
    const createdScale: Scale = {
      name: scale.name,
      screenLength: scale.screenLength,
      screenUnitType: scale.screenLengthUoM.name,
      drawingLength: scale.drawingLength,
      drawingUnitType: scale.drawingLengthUoM.name,
      scaleType: "custom"
    };
    this.scalesFacade.createScale(createdScale);
    // this.scalesFacade.scaleCreated$.pipe(withLatestFrom(this.isScaleSaving$), take(1))
    //   .subscribe(([created,saving]) => {
    //       this.popupVisible = !(created === true && saving === false);
    //   });
  }

  onCreateScaleCanceled(){
    this.scalesFacade.cancelScaleDialog();
  }

  createScale(){
    this.scalesFacade.openCreateScaleDialog();
  }
}
