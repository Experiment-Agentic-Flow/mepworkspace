import { CommonModule } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, input, OnInit, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  protected title = FILE_GENERATION_WIZARD_STEPS.publicationType;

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

  buildRadioButtonLabel(publicationType: PublicationType): string {
    return `${publicationType.shortName} (${publicationType.name})`;
  }

  publicationTypeChanged(event: PublicationType): void {
    this.publicationTypeSelected.emit(event);
  }
}
