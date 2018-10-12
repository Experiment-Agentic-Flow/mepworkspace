import { NgModule, ModuleWithProviders } from '@angular/core'
import { CommonModule } from '@angular/common';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { RouterModule, Route } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { DevExtremeModule } from 'devextreme-angular';
import { ToastModule } from '@hcworkspace/toast';
import { DrawingListComponent } from './components/drawing-list/drawing-list.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { initialState as drawingsInitialState, drawingsReducer } from './+state/drawings.reducer';
import { DrawingsEffects } from './+state/drawings.effects';
import { DrawingsFacade } from './+state/drawings.facade';
import { DrawingsConfig } from './config/drawings.config';
import { DrawingService } from './services/drawings.service';

export const drawingRoutes: Route[] = [
  { path: '', component: DrawingComponent, canActivate: [AuthguardService] },
];

@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    AngularFontAwesomeModule,
    DevExtremeModule,
    ToastModule,
    StoreModule.forFeature('drawings', drawingsReducer, { initialState: drawingsInitialState }),
    EffectsModule.forFeature([DrawingsEffects])
  ],
  providers: [
    DrawingsFacade,
    DrawingService
  ],
  declarations: [DrawingComponent, DrawingListComponent]
})

export class DrawingsModule {
  public static forRoot(config: DrawingsConfig): ModuleWithProviders {
    return {
      ngModule: DrawingsModule,
      providers: [
        { provide: DrawingsConfig, useValue: config }
      ]
    }
  }
}

