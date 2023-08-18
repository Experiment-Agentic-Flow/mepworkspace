import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { SearchComponent } from './containers/search/search.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const searchFeatureRoutes: Route[] = [
  {
    path: '',
    component: SearchComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(searchFeatureRoutes),
    SharedContentUnifiedSearchFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [SearchComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    }]
})
export class SxuiSearchFeatureModule {}
