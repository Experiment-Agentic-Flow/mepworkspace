import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormulaEngineConfig } from './config/formula-engine.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedFormulaEngineDataAccessModule {
  static forRoot(config: FormulaEngineConfig): ModuleWithProviders<SharedFormulaEngineDataAccessModule> {
    return {
      ngModule: SharedFormulaEngineDataAccessModule,
      providers: [{ provide: FormulaEngineConfig, useValue: config }],
    };
  }
}
