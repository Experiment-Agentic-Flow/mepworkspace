import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { CustomItemDataSourceBuilderService } from './services/custom-item-datasource-builder.service';
import { CustomItemsConfig } from './config/custom-items.config';

@NgModule({
  imports: [CommonModule],
  providers: [CustomItemDataSourceBuilderService],
})
export class HcuiTakeoffCustomItemsDataAccessModule {
  static forRoot(config: CustomItemsConfig): ModuleWithProviders<HcuiTakeoffCustomItemsDataAccessModule> {
    return {
      ngModule: HcuiTakeoffCustomItemsDataAccessModule,
      providers: [{ provide: CustomItemsConfig, useValue: config }],
    };
  }
}
