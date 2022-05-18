import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormulaEngineConfig } from './config/formula-engine.config';

@NgModule({
  imports: [CommonModule]
})
export class TwineuiFormulaEngineDataAccessModule {
  static forRoot(config: FormulaEngineConfig): ModuleWithProviders<TwineuiFormulaEngineDataAccessModule> {
    return {
      ngModule: TwineuiFormulaEngineDataAccessModule,
      providers: [{ provide: FormulaEngineConfig, useValue: config }]
    };
  }
}
