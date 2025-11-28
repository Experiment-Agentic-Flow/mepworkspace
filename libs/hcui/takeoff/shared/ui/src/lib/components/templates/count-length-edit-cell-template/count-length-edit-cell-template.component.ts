import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxTooltipModule, DxTemplateModule, DxNumberBoxModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { CountLengthCellTemplateExtensionMethods } from '@hcworkspace/hcui/takeoff/shared/ui';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'mep-count-length-edit-cell-template',
  templateUrl: './count-length-edit-cell-template.component.html',
  styleUrls: ['./count-length-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTemplateModule,
    DxTooltipModule,
    DxNumberBoxModule,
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
export class CountLengthEditCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: CountLengthCellTemplateExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

 onEditorInitialized(e: { component?: any }) {
    const component = e.component;
    if (component) {
      requestAnimationFrame(() => {
          const inputElement = component.element().querySelector('.dx-texteditor-input');
          if (inputElement) {
            inputElement.select();
          }
        });
    }
  }

  onDataChange($event, cellInfo) {
    let value = $event.value;
    const roundedValue = value != null ? Math.round(value * 100) / 100 : value;
    cellInfo.setValue(roundedValue);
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
    const isLinked = !!currentLineItem.annotationGroupId;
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

    isReadOnlyCell = isReadOnlyCell || isLinked;
    const showAnnotation = shouldDisplayAnnotationIcon && isLinked;

    return [quantityToDisplay, isReadOnlyCell, showAnnotation];
  }
}
