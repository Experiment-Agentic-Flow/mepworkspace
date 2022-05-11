import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormulaService } from './services/formula.service';
import { FormulaRepository } from './services/formula-repository';

@NgModule({
  imports: [CommonModule],
  providers: [
    FormulaService,
    FormulaRepository
  ]
})
export class SharedFormulasDataAccessModule {}
