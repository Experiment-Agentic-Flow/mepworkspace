import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FILE_GENERATION_WIZARD_STEPS } from '@hcworkspace/building-materials-publications/file-generation/model';

@Component({
  selector: 'mep-select-publication-type',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  templateUrl: './select-publication-type.component.html',
  styleUrls: ['./select-publication-type.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectPublicationTypeComponent {
  protected title = FILE_GENERATION_WIZARD_STEPS.selectPublicationType.label;
}
