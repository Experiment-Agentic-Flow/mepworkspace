import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { BillOfMaterialsEffects } from './+state/bill-of-materials.effects';
import { BillOfMaterialsFacade } from './+state/bill-of-materials.facade';
import { BILL_OF_MATERIALS_FEATURE_KEY, billOfMaterialsReducer } from './+state/bill-of-materials.reducer';
import { BillOfMaterialsDataAccessConfig } from './config/bill-of-materials.config';
import { PartSearchGetToPostInterceptor } from './services/part-search-get-to-post.interceptor';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(BILL_OF_MATERIALS_FEATURE_KEY, billOfMaterialsReducer),
    EffectsModule.forFeature([BillOfMaterialsEffects]),
  ],
  providers: [
    BillOfMaterialsFacade,
    { provide: HTTP_INTERCEPTORS, useClass: PartSearchGetToPostInterceptor, multi: true },
  ],
})
export class FabuiBillOfMaterialsDataAccessModule {
  static forRoot(config: BillOfMaterialsDataAccessConfig): ModuleWithProviders<FabuiBillOfMaterialsDataAccessModule> {
    return {
      ngModule: FabuiBillOfMaterialsDataAccessModule,
      providers: [{ provide: BillOfMaterialsDataAccessConfig, useValue: config }],
    };
  }
}
