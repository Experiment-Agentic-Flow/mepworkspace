import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { AuthguardService } from '@hcworkspace/authenticate';
import { SUMMARY_FEATURE_KEY, initialState as summaryInitialState, summaryReducer } from './+state/summary.reducer';
import { SummaryEffects } from './+state/summary.effects';
import { SummaryFacade } from './+state/summary.facade';
import { SummaryComponent } from './containers/summary.component';
import { PipingItemsComponent } from './components/piping-items/piping-items.component';
import { SummaryNavigationComponent } from './components/summary-navigation/summary-navigation.component';
import { SummaryConfig } from './config/summary.config';
import { DxDataGridModule } from 'devextreme-angular';

export const summaryRoutes: Route[] =
  [

    { path: '', component: SummaryComponent, canActivate: [AuthguardService] },
    { path: 'summary/pipingitems', component: PipingItemsComponent }

  ];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxDataGridModule,
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState: summaryInitialState }),
    EffectsModule.forFeature([SummaryEffects])
  ],
  declarations: [
    SummaryComponent, SummaryNavigationComponent, PipingItemsComponent
  ],
  exports : [
    SummaryComponent, PipingItemsComponent, SummaryNavigationComponent
  ],
  providers: [SummaryFacade]
})
export class SummaryModule {
  static forRoot(config: SummaryConfig): ModuleWithProviders {
    return {
      ngModule: SummaryModule,
      providers: [{ provide: SummaryConfig, useValue: config }]
    };
  }
}
