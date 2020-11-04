import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromHangers from './+state/hangers.reducer';
import { HangersInitializeEffects } from './+state/hangers-initialize.effects';
import { HangersMainDialogComponent } from './components/hangers-main-dialog/hangers-main-dialog.component';
import { initialHangersState } from './+state/hangers.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromHangers.HANGERS_FEATURE_KEY, fromHangers.hangersReducer, {initialState: initialHangersState}),
    EffectsModule.forFeature([HangersInitializeEffects]) //todo add rest of effects
  ],
  declarations: [HangersMainDialogComponent]
})
export class HangersDataAccesModule {
  static forRoot(): ModuleWithProviders<HangersDataAccesModule> {
    return {
      ngModule: HangersDataAccesModule,
      providers: [] //todo?
    };
  }
}

