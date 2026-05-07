import { NgModule } from '@angular/core';
import { ManageViewComponent } from './components/manage-view/manage-view.component';
import { ViewOptionsComponent } from './components/view-options/view-options.component';
import { ViewSelectorComponent } from './components/view-selector/view-selector.component';
import { CreateViewComponent } from './components/create-view/create-view.component';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [ManageViewComponent, CreateViewComponent, ViewOptionsComponent, ViewSelectorComponent],
  exports: [ManageViewComponent, ViewOptionsComponent, ViewSelectorComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingGridViewsFeatureModule {}
