import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { EmployeesEffects } from './+state/employees.effects';
import { EmployeesFacade } from './+state/employees.facade';
import * as fromEmployees from './+state/employees.reducer';
import { EmployeesDataAccessConfig } from './config/employees.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromEmployees.EMPLOYEES_FEATURE_KEY,
      fromEmployees.employeesReducer
    ),
    EffectsModule.forFeature([EmployeesEffects]),
    BrowserModule,
    HttpClientModule
  ],
  providers: [EmployeesFacade],
})
export class FabuiEmployeesDataAccessModule {
    static forRoot(config: EmployeesDataAccessConfig): ModuleWithProviders<FabuiEmployeesDataAccessModule> {
      return {
        ngModule: FabuiEmployeesDataAccessModule,
        providers: [{ provide: EmployeesDataAccessConfig, useValue: config }]
      };
    }
}
