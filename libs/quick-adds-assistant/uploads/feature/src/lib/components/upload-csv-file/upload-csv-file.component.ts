import { Component, ElementRef, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { QuickAddsAssistantUploadsFacade } from '@hcworkspace/quick-adds-assistant/uploads/data-access';

@Component({
  selector: 'mep-upload-csv-file',
  templateUrl: './upload-csv-file.component.html',
  styleUrl: './upload-csv-file.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UploadCsvFileComponent {
  @Input() isFileUploading: boolean;
  @Input() allowMultiple: boolean;
  @ViewChild('fileInput') fileInput: ElementRef;
  isTrainingData: boolean = false;
  showModelDataSetPopup: boolean = false;
  files: File[] = [];

  constructor(private uploadsFacade: QuickAddsAssistantUploadsFacade) {}

  onUploadClick(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.files = Array.from(input.files);

      if (this.allowMultiple) {
        this.showModelDataSetPopup = true;
      } else {
        this.uploadsFacade.uploadFile(this.files[0]);
      }

      input.value = '';
    }
  }

  setModelDataSetChoice(choice: boolean): void {
    this.isTrainingData = choice;
    this.showModelDataSetPopup = false;
    this.uploadsFacade.uploadResult(this.files, this.isTrainingData);
  }
}
