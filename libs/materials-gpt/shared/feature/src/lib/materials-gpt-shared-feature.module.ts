import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';

import { MaterialsGptSharedDataAccessModule } from '@hcworkspace/materials-gpt/shared/data-access';

@NgModule({
  imports: [MaterialsGptSharedDataAccessModule],
  declarations: [],
  exports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MaterialsGptSharedFeatureModule {}
