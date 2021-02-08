import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'sizesTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ formatSizes(cell.data.sizes, cell.data.size) }}
    </div>
  `,
})
export class SizesCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoLocaleService: TranslocoLocaleService) {
    super();
  }

  public formatSizes = (sizes: string[], size: string) => {
    let sizeDataSizeCollapse = null;
    if (sizes[0]) {
      sizeDataSizeCollapse = sizes[0];
    }
    if (sizes[1]) {
      sizeDataSizeCollapse = sizeDataSizeCollapse + 'x' + sizes[1];
    }
    if (sizes[2]) {
      sizeDataSizeCollapse = sizeDataSizeCollapse + 'x' + sizes[2];
    }
    if(sizeDataSizeCollapse == null){
      sizeDataSizeCollapse = size;
    }
    return sizeDataSizeCollapse;
  };
}
