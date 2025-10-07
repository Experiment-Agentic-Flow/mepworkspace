import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxTooltipModule, DxTemplateModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { CountLengthCellTemplateExtensionMethods } from './count-length-cell-template-extension-methods';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'mep-count-length-cell-template',
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, DxTemplateModule, DxTooltipModule, AngularSvgIconModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true
    }
  ]
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: CountLengthCellTemplateExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  showAnnotation(cellData: any) {
    const { showAnnotationIcon } = this.extensionMethods.loadCellLookupData(cellData);
    return showAnnotationIcon;
  }
}
