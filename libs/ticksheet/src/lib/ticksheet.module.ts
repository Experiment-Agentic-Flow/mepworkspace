import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { DetachedTicksheetComponent } from './components/detached-ticksheet/detached-ticksheet.component';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { TicksheetConfig } from './config/ticksheetConfig';
import { TicksheetService } from './services/ticksheet.service';
import { TicksheetConfigService } from './config/ticksheet-config.service';

export const ticksheetRoutes: Route[] = [
  {path: '', component: TakeoffTicksheetComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxSelectBoxModule,
    DxTextBoxModule
  ],
  declarations: [TakeoffTicksheetComponent, DetachedTicksheetComponent, TicksheetTotalsComponent],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent]
})

export class TicksheetModule {
  public static forRoot(config: TicksheetConfig): ModuleWithProviders {
    return {
      ngModule: TicksheetModule,
      providers: [
        TicksheetService, {
          provide: TicksheetConfigService,
          useValue: config
        }
      ]
    }
  }
}

