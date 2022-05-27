import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssembliesService } from './services/assemblies.service';
import { AssembliesConfig } from './config/assemblies.config';
import { AssembliesFacade } from './+state/assemblies.facade';
import { EffectsModule } from '@ngrx/effects';
import { AssembliesEffects } from './+state/assemblies.effects';

@NgModule({
  imports: [
    CommonModule,
    EffectsModule.forFeature([AssembliesEffects]),
  ],
  providers: [AssembliesService, AssembliesFacade],
})
export class SharedAssembliesDataAccessModule {
  static forRoot(config: AssembliesConfig): ModuleWithProviders<SharedAssembliesDataAccessModule> {
    return {
      ngModule: SharedAssembliesDataAccessModule,
      providers: [{ provide: AssembliesConfig, useValue: config }],
    };
  }
}
