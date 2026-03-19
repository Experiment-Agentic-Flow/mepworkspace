import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FILE_GENERATION_WIZARD_STEPS } from '@hcworkspace/building-materials-publications/file-generation/model';

@Component({
  selector: 'mep-export-parameters',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  templateUrl: './export-parameters.component.html',
  styleUrls: ['./export-parameters.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ExportParametersComponent {
  protected title = FILE_GENERATION_WIZARD_STEPS.reviewExportParameters.label;
}
