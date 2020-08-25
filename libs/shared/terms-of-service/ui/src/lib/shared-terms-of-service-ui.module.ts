import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TermsViewComponent } from './components/terms-view/terms-view.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';

@NgModule({
  imports: [
    CommonModule,  
    PdfViewerModule,
    FormsModule
  ],
  declarations: [TermsViewComponent],
  exports: [TermsViewComponent]
})
export class SharedTermsOfServiceUiModule {}
