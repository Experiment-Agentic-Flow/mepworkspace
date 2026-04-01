import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  FILE_GENERATION_WIZARD_STEPS,
  PUBLICATION_TYPE_SHORT_NAME,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-select-publication-type',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './select-publication-type.component.html',
  styleUrls: ['./select-publication-type.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectPublicationTypeComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  private readonly customPublicationType: PublicationType = {
    publicationKey: null,
    shortName: `${PUBLICATION_TYPE_SHORT_NAME.electricalDistributor}${PUBLICATION_TYPE_SHORT_NAME.electricalSupplies}`,
    name: `${PUBLICATION_TYPE_SHORT_NAME.electricalDistributor} + ${PUBLICATION_TYPE_SHORT_NAME.electricalSupplies}`,
  };

  protected title = FILE_GENERATION_WIZARD_STEPS.publicationTypes;
  readonly publicationTypes = signal<PublicationType[]>([]);
  readonly selectedValue = input<PublicationType[]>();
  readonly publicationTypeSelected = output<PublicationType[]>();
  readonly loading = signal(false);

  readonly fomattedSelectedValue = computed<PublicationType | null>(() =>
    this.selectedValue()?.length === 2 ? this.customPublicationType : this.selectedValue()?.[0]
  );

  ngOnInit(): void {
    this.loading.set(true);
    this.fileGenerationFacade.getPublicationTypes();

    this.fileGenerationFacade.publicationTypes$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((types) => {
      if (types) {
        if (types?.length > 0) {
          this.publicationTypes.set([this.customPublicationType, ...types]);
        }
        this.loading.set(false);
      }
    });
  }

  isSelected(publicationType: PublicationType): boolean {
    if (!this.selectedValue()) {
      return false;
    }

    return publicationType.publicationKey === this.fomattedSelectedValue()?.publicationKey;
  }

  buildRadioButtonLabel(publicationType: PublicationType): string {
    if (publicationType.publicationKey === this.customPublicationType.publicationKey) {
      return publicationType.name;
    }

    return `${publicationType.shortName} (${publicationType.name})`;
  }

  publicationTypeChanged(event: PublicationType): void {
    if (event.publicationKey === this.customPublicationType.publicationKey) {
      this.publicationTypeSelected.emit(
        this.publicationTypes().filter(
          (type) =>
            type.shortName === PUBLICATION_TYPE_SHORT_NAME.electricalDistributor ||
            type.shortName === PUBLICATION_TYPE_SHORT_NAME.electricalSupplies
        )
      );
    } else {
      this.publicationTypeSelected.emit([event]);
    }
  }
}
