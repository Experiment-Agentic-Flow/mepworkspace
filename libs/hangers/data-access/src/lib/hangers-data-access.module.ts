import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import * as fromHangers from './+state/hangers.reducer';
import { HangersInitializeEffects } from './+state/hangers-initialize.effects';
import { FooterComponent } from './components/footer/footer.component';
import { DistributionComponent } from './components/distribution/distribution.component';
import { SelectionComponent } from './components/selection/selection.component';
import { OptionsComponent } from './components/options/options.component';
import { UserpreferencesComponent } from './components/userpreferences/userpreferences.component';
import { HangersShellComponent } from './components/hangers-shell/hangers-shell.component';
import { HangersConfigService } from './services/hangers-config.service';
import { HangersPrepareConfigurator } from './prepare/hangers-prepare-config';
import { HangersPrepareResolver } from './prepare/hangers-prepare.resolver';
import { HangersProgressConfigurator } from './progress/hangers-progress-configurator';
import { HangersProgressResolver } from './progress/hangers-progress.resolver';
import { TeklamepSharedButtonsModule } from '../../../../teklamep/shared/buttons/src/lib/teklamep-shared-buttons.module';
import { HangersPrepareEffects } from './+state/hangers-prepare.effects';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TeklamepSharedButtonsModule,
    EffectsModule.forFeature([HangersInitializeEffects]),
    EffectsModule.forFeature([HangersPrepareEffects]),
    StoreModule.forFeature(fromHangers.HANGERS_FEATURE_KEY, fromHangers.hangersReducer),
    // EffectsModule.forRoot([HangersInitializeEffects]), // todo
    // EffectsModule.forRoot([HangersPrepareEffects])
  ],
  declarations: [
    FooterComponent,
    DistributionComponent,
    SelectionComponent,
    OptionsComponent,
    UserpreferencesComponent,
    HangersShellComponent
  ],
  exports: [HangersShellComponent],
  providers: [HangersPrepareConfigurator, HangersPrepareResolver, HangersProgressConfigurator, HangersProgressResolver],
  bootstrap: [HangersDataAccessModule]
})
export class HangersDataAccessModule {
  static forRoot(): ModuleWithProviders<HangersDataAccessModule> {
    return {
      ngModule: HangersDataAccessModule,
      providers: [HangersConfigService]
    };
  }
}
