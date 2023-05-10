import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { featureScopeName, featureScopeLoader } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContentLifecycleRequestComponent } from './components/content-lifecycle-request/content-lifecycle-request.component';
import { Route, RouterModule } from '@angular/router';

export const contentEnhancementRequestFeatureRoutes: Route[] = [
  {
    path: 'contentLifeCycleRequest',
    component: ContentLifecycleRequestComponent,
    data:{
      menuType: "Home",
      menuItemIds: ['menuContentLifecycleRequest']
    }
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(contentEnhancementRequestFeatureRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [
    ContentLifecycleRequestComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalContentEnhancementRequestFeatureModule {}
