import { Component, Input } from '@angular/core';
import { UploadDocumentsComponent } from '../upload-documents/upload-documents.component';

@Component({
  selector: 'mep-empty-page',
  templateUrl: './empty-page.component.html',
  styleUrl: './empty-page.component.scss',
  standalone: true,
  imports: [UploadDocumentsComponent],
})
export class EmptyPageComponent {
  @Input() areFilesUploading: boolean;
}
