import { Component, OnInit, ViewChild } from '@angular/core';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { NewScaleComponent } from '../new-scale/new-scale.component';
@Component({
  selector: 'mep-scales-settings',
  templateUrl: './scales-settings.component.html',
  styleUrls: ['./scales-settings.component.scss']
})
export class ScalesSettingsComponent implements OnInit {
  alive = true;
  gridOptions: MEPGridOptions;
  isScalesLoaded$: Observable<boolean>;
  isScalesLoading$:Observable<boolean>;
  popupVisible: boolean = false;
  isCreateScalePopupVisible$: Observable<boolean>;
  @ViewChild(NewScaleComponent) newScaleCmp: NewScaleComponent
  constructor(
    private scalesFacade:ScalesFacade, 
    private scalesGridConfig: ScalesSettingsGridConfig
   ) {
    this.configureGridOptions();
 }

  ngOnInit(): void {
    this.isScalesLoaded$ = this.scalesFacade.isScalesLoaded$;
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
  }

  onScaleCreated(scale){
    const createdScale: Scale = {
      name: scale.name,
      screenLength: scale.screenLength,
      screenUnitType: scale.screenLengthUoM.name,
      drawingLength: scale.drawingLength,
      drawingUnitType: scale.drawingLengthUoM.name,
    };
    this.scalesFacade.createScale(createdScale);
    this.scalesFacade.scaleCreated$.subscribe((createdScale: boolean) => {
      this.popupVisible = false;
    });
  }

  onCreateScaleCanceled(){
    this.popupVisible = false;
  }
  
  createScale(ev){
    this.popupVisible = true;
    this.newScaleCmp.createScaleForm.reset();
    this.newScaleCmp.submitted = false;
  }
}
