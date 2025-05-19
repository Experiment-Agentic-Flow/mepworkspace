import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { QuickAddsAssistantUploadsFacade } from '@hcworkspace/quick-adds-assistant/uploads/data-access';

@Component({
  selector: 'mep-upload-csv-file',
  templateUrl: './upload-csv-file.component.html',
  styleUrl: './upload-csv-file.component.scss',
  standalone: false,
})
export class UploadCsvFileComponent {
  @Input() isCsvUploading: boolean;
  @ViewChild('fileInput') fileInput: ElementRef;

  constructor(private uploadsFacade: QuickAddsAssistantUploadsFacade) {}

  onUploadClick(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.uploadsFacade.uploadCSVFile(file);
    }

    input.value = '';
  }
}
