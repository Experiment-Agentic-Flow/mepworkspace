import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-upload-image-to-connect',
  templateUrl: './upload-image-to-connect.component.html',
  styleUrls: ['./upload-image-to-connect.component.scss'],
})
export class UploadImageToConnectComponent implements OnChanges {
  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

  @Input({ required: true }) isOpenFilesBrowser = false;
  @Output() onCloseFilesBrowser = new EventEmitter();
  @Output() onImageUploaded = new EventEmitter<string>();

  private readonly acceptedFilesExtensions: string[] = ['.png', '.jpg', '.jpeg'];
  readonly acceptedFilesExtensionsSting = this.acceptedFilesExtensions.join(',');

  constructor(
    private projectFilesFacade: ProjectFilesFacade,
    private mepToastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.isOpenFilesBrowser?.currentValue) {
      this.fileInput?.nativeElement?.click();
    }
  }

  async onOpenFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const imageFile = input.files?.[0];

    if (imageFile) {
      const fileExtension = imageFile.name.split('.').pop().toLowerCase();

      if (this.acceptedFilesExtensions.includes('.' + fileExtension)) {
        const folderId = await this.projectFilesFacade.getOrCreateLiveCountImagesFolder();
        if (folderId) {
          const { connectFileIdPromise } = await this.projectFilesFacade.uploadFileToConnect(imageFile, folderId);
          const connectFileId = await connectFileIdPromise;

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

    this.onCloseFilesBrowser.emit();
  }

  onCancel() {
    this.onCloseFilesBrowser.emit();
  }
}
