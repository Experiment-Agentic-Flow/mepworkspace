import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, inject, OnInit, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  FILE_GENERATION_WIZARD_STEPS,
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
    shortName: 'EDES',
    name: 'ED + ES',
  };

  protected title = FILE_GENERATION_WIZARD_STEPS.selectPublicationType;
  readonly publicationTypes = signal<PublicationType[]>([]);
  readonly publicationTypeSelected = output<PublicationType[]>();

  ngOnInit(): void {
    this.fileGenerationFacade.getPublicationTypes();

    this.fileGenerationFacade.publicationTypes$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((types) => {
      if (types.length) {
        this.publicationTypes.set([this.customPublicationType, ...types]);
      }
    });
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
        this.publicationTypes().filter((type) => type.shortName === 'ED' || type.shortName === 'ES')
      );
    } else {
      this.publicationTypeSelected.emit([event]);
    }
  }
}
