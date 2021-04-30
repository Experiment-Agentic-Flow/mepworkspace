import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxFileUploaderModule} from 'devextreme-angular';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  declarations: [ FileUploadComponent ],
  imports: [CommonModule, DxFileUploaderModule, TranslocoModule],
  exports: [FileUploadComponent]
})
export class SharedDrawingsFeatureModule {}
