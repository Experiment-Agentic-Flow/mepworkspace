import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import {
  ImageAnnotationProcessor,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Component({
  selector: 'mep-add-image',
  templateUrl: './add-image.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddImageComponent implements OnChanges {
  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

  @Input({ required: true }) isOpen = false;
  @Output() onClose = new EventEmitter();

  isEstimateLinkedToProject: boolean;

  readonly acceptedFilesExtensionsString = this.imageAnnotationProcessor.acceptedFilesExtensions.join(',');
  readonly isAddImageNoProjectPopupVisible$ = this.sharedGraphicalTakeoffFacade.showAddImageNoProjectPopup$;

  constructor(
    private estimateFacade: EstimatesFacade,
    private imageAnnotationProcessor: ImageAnnotationProcessor,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    this.estimateFacade.isEstimateLinkedToProject$.pipe(takeUntilDestroyed()).subscribe((isEstimateLinkedToProject) => {
      this.isEstimateLinkedToProject = isEstimateLinkedToProject;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.isOpen?.currentValue) {
      if (this.isEstimateLinkedToProject) {
        this.fileInput?.nativeElement?.click();
      } else {
        this.sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup(true);
        this.onClose.emit();
      }
    }
  }

  async onOpenFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const imageFile = input.files?.[0];

    // reset the input to be able to trigger the "onChange()" event
    // when the same file is selected again
    input.value = '';
    this.onClose.emit();
    this.sharedGraphicalTakeoffFacade.resetActiveTool();

    if (imageFile) {
      await this.imageAnnotationProcessor.createImageAnnotation(imageFile);
    }
  }

  onCancel() {
    this.onClose.emit();
    this.sharedGraphicalTakeoffFacade.resetActiveTool();
  }

  onCloseAddImageNoProjectPopup() {
    this.sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup(false);
    this.onClose.emit();
  }
}
