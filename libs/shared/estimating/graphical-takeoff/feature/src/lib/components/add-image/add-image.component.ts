import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ImageAnnotationProcessor } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-add-image',
  templateUrl: './add-image.component.html',
})
export class AddImageComponent implements OnChanges {
  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

  @Input({ required: true }) isOpen = false;
  @Output() onClose = new EventEmitter();
  @Output() onImageUploaded = new EventEmitter<string>();

  private readonly acceptedFilesExtensions: string[] = ['.png', '.jpg', '.jpeg'];
  readonly acceptedFilesExtensionsString = this.acceptedFilesExtensions.join(',');

  constructor(
    private imageAnnotationProcessor: ImageAnnotationProcessor,
    private mepToastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.isOpen?.currentValue) {
      this.fileInput?.nativeElement?.click();
    }
  }

  async onOpenFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const imageFile = input.files?.[0];

    if (imageFile) {
      const fileExtension = imageFile.name.split('.').pop().toLowerCase();

      if (this.acceptedFilesExtensions.includes('.' + fileExtension)) {
        const connectFileId = await this.imageAnnotationProcessor.uploadFile(imageFile);
        if (connectFileId) {
          this.onImageUploaded.emit(connectFileId);
        }

        // reset the input to be able to trigger the "onChange()" event
        // when the same file is selected again
        input.value = '';
      } else {
        this.mepToastService.warning(
          this.translocoService.translate('projectFilesFeature.uploadImagesToConnect.acceptedImageTypes')
        );
      }
    }

    this.onClose.emit();
  }

  onCancel() {
    this.onClose.emit();
  }
}
