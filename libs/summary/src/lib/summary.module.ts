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
import { JobItemsComponent } from './components/job-items/job-items.component';
import { SummaryService } from './services/summary.service';
import { ToastModule } from '@hcworkspace/toast';

export const summaryRoutes: Route[] =
  [
    { path: '',  canActivate: [AuthguardService], component: SummaryComponent,
      children: [
        { path: '', component: PipingItemsComponent },
        { path: 'piping-items', component: PipingItemsComponent },
        { path: 'job-items', component: JobItemsComponent }
      ]
    }
  ];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    //RouterModule.forChild(summaryRoutes),
    DxDataGridModule,
    ToastModule,
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState: summaryInitialState }),
    EffectsModule.forFeature([SummaryEffects])
    
  ],
  declarations: [
    SummaryComponent, SummaryNavigationComponent, JobItemsComponent, PipingItemsComponent
  ],
  exports : [
    SummaryComponent, PipingItemsComponent, JobItemsComponent, SummaryNavigationComponent
  ],
  providers: [SummaryFacade, SummaryService]
})
export class SummaryModule {
  static forRoot(config: SummaryConfig): ModuleWithProviders {
    return {
      ngModule: SummaryModule,
      providers: [{ provide: SummaryConfig, useValue: config }]
    };
  }
}
