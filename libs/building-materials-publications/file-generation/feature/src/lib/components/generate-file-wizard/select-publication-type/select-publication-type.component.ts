import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  inject,
  input,
  OnInit,
  output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  WIZARD_STEPS_TITLE,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-select-publication-type',
  imports: [SharedUserInterfaceMepSpinnerModule],
  templateUrl: './select-publication-type.component.html',
  styleUrls: ['./select-publication-type.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectPublicationTypeComponent implements OnInit {
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  protected readonly title = WIZARD_STEPS_TITLE.publicationType;

  readonly selectedValue = input<PublicationType>();
  readonly publicationTypeSelected = output<PublicationType>();

  readonly publicationTypes = toSignal<PublicationType[]>(this.fileGenerationFacade.publicationTypes$, {
    initialValue: null,
  });
  readonly loading = computed(() => !this.publicationTypes());

  ngOnInit(): void {
    this.fileGenerationFacade.getPublicationTypes();
  }

  isSelected(publicationType: PublicationType): boolean {
    if (!this.selectedValue()) {
      return false;
    }

    return publicationType.publicationKey === this.selectedValue()?.publicationKey;
  }

  publicationTypeChanged(event: PublicationType): void {
    this.publicationTypeSelected.emit(event);
  }
}
