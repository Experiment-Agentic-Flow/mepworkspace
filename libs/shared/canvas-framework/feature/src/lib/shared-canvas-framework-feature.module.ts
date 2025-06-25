import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { PointStyleViewerComponent } from './components/point-style-viewer/point-style-viewer.component';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  declarations: [PointStyleViewerComponent],
  exports: [PointStyleViewerComponent],
  providers: [],
})
export class SharedCanvasFrameworkFeatureModule {}
