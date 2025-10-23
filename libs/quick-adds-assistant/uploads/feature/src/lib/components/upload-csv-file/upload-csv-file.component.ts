import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { QuickAddsAssistantUploadsFacade } from '@hcworkspace/quick-adds-assistant/uploads/data-access';

@Component({
  selector: 'mep-upload-csv-file',
  templateUrl: './upload-csv-file.component.html',
  styleUrl: './upload-csv-file.component.scss',
  standalone: false,
})
export class UploadCsvFileComponent {
  @Input() isFileUploading: boolean;
  @Input() allowMultiple: boolean;
  @ViewChild('fileInput') fileInput: ElementRef;

  constructor(private uploadsFacade: QuickAddsAssistantUploadsFacade) {}

  onUploadClick(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const files: File[] = Array.from(input.files);

      if (this.allowMultiple) {
        this.uploadsFacade.uploadResult(files);
      } else {
        this.uploadsFacade.uploadFile(files[0]);
      }

      input.value = '';
    }
  }
}
