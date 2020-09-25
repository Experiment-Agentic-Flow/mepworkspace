import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TermsViewComponent } from './components/terms-view/terms-view.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { TermsRendererComponent } from './components/terms-renderer/terms-renderer.component';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@NgModule({
  imports: [
    CommonModule,
    PdfViewerModule,
    FormsModule,
    NgxExtendedPdfViewerModule
  ],
  declarations: [TermsViewComponent, TermsRendererComponent],
  exports: [TermsViewComponent]
})
export class SharedTermsOfServiceUiModule {}
