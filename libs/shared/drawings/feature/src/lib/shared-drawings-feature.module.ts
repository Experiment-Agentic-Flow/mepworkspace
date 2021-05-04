import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxFileUploaderModule} from 'devextreme-angular';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { TranslocoModule } from '@ngneat/transloco';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';


@NgModule({
  declarations: [ FileUploadComponent, DrawingRotationComponent ],
  imports: [CommonModule, DxFileUploaderModule, TranslocoModule],
  exports: [FileUploadComponent, DrawingRotationComponent]
})
export class SharedDrawingsFeatureModule {}