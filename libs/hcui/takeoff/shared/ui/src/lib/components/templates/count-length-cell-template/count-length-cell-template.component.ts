import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxTooltipModule, DxTemplateModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { CountLengthCellTemplateExtensionMethods } from './count-length-cell-template-extension-methods';
import { featureScopeFactory } from '../../../transloco.scope';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-count-length-cell-template',
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTemplateModule,
    DxTooltipModule,
    AngularSvgIconModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: CountLengthCellTemplateExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  showAnnotation(cellData: any) {
    const { showAnnotationIcon } = this.loadCellLookupData(cellData);
    return showAnnotationIcon;
  }

  loadCellLookupData = (cell) => {
    let quantityToDisplay = null;
    let isReadOnlyCell = false;
    let showAnnotation = false;

    [quantityToDisplay, isReadOnlyCell, showAnnotation] = this.getCountLengthInfo(cell);
    return {
      cellText: quantityToDisplay,
      isReadOnly: isReadOnlyCell,
      showAnnotationIcon: showAnnotation,
    };
  };

  private getCountLengthInfo(cellData) {
    let quantityToDisplay = null;
    let isReadOnlyCell = false;
    let shouldDisplayAnnotationIcon = true;

    const currentLineItem: EstimateLineItem = cellData.data;
    const columnName = cellData.column.name;
    const isWithAnnotation = !!currentLineItem.annotationGroupId;

    switch (columnName) {
      case 'count': {
        if (
          AssemblyType.Count === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyCount;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Count) {
          quantityToDisplay = currentLineItem.quantity;
        } else {
          isReadOnlyCell = true;
          shouldDisplayAnnotationIcon = false;
        }
        break;
      }
      case 'length': {
        if (
          AssemblyType.Length === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyLength;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
          quantityToDisplay = currentLineItem.quantity;
        } else {
          isReadOnlyCell = true;
          shouldDisplayAnnotationIcon = false;
        }
        break;
      }
    }

    isReadOnlyCell = isReadOnlyCell || isWithAnnotation;
    const showAnnotation = shouldDisplayAnnotationIcon && isWithAnnotation;

    return [quantityToDisplay, isReadOnlyCell, showAnnotation];
  }
}
