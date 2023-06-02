import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { PointStyleViewerComponent } from './components/point-style-viewer/point-style-viewer.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule.forRoot()],
  declarations: [PointStyleViewerComponent],
  exports: [PointStyleViewerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedCanvasFrameworkFeatureModule {}
