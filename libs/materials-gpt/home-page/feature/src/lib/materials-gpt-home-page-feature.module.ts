import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HomePageComponent } from './containers/home-page/home-page.component';
import { MaterialsGptSharedFeatureModule } from '@hcworkspace/materials-gpt/shared/feature';

export const homePageRoutes: Route[] = [
  {
    path: '',
    component: HomePageComponent,
  },
];
@NgModule({
  imports: [RouterModule.forChild(homePageRoutes), MaterialsGptSharedFeatureModule],
  declarations: [],
  exports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MaterialsGptHomePageFeatureModule {}
