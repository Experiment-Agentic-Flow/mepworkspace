import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { FeedmeComponent } from './containers/feedme/feedme.component';
import { MaterialsGptFeedmeDataAccessModule } from '@hcworkspace/materials-gpt/feedme/data-access';
import { MaterialsGptSharedFeatureModule } from '@hcworkspace/materials-gpt/shared/feature';

export const feedmeRoutes: Route[] = [
  {
    path: '',
    component: FeedmeComponent,
  },
];
@NgModule({
  imports: [RouterModule.forChild(feedmeRoutes), MaterialsGptFeedmeDataAccessModule, MaterialsGptSharedFeatureModule],
  declarations: [],
  exports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MaterialsGptFeedmeFeatureModule {}
