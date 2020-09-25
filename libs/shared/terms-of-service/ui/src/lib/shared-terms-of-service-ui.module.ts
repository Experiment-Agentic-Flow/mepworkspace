import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TermsViewComponent } from './components/terms-view/terms-view.component';
import { TermsRendererComponent } from './components/terms-renderer/terms-renderer.component';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@NgModule({
  imports: [CommonModule, NgxExtendedPdfViewerModule, FormsModule],
  declarations: [TermsViewComponent, TermsRendererComponent],
  exports: [TermsViewComponent]
})
export class SharedTermsOfServiceUiModule {}
