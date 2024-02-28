import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ImageAnnotationProcessor } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Component({
  selector: 'mep-add-image',
  templateUrl: './add-image.component.html',
})
export class AddImageComponent implements OnChanges {
  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

  @Input({ required: true }) isOpen = false;
  @Output() onClose = new EventEmitter();

  readonly acceptedFilesExtensionsString = this.imageAnnotationProcessor.acceptedFilesExtensions.join(',');

  constructor(private imageAnnotationProcessor: ImageAnnotationProcessor) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.isOpen?.currentValue) {
      this.fileInput?.nativeElement?.click();
    }
  }

  async onOpenFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const imageFile = input.files?.[0];

    // reset the input to be able to trigger the "onChange()" event
    // when the same file is selected again
    input.value = '';
    this.onClose.emit();

    if (imageFile) {
      await this.imageAnnotationProcessor.createImageAnnotation(imageFile);
    }
  }

  onCancel() {
    this.onClose.emit();
  }
}
