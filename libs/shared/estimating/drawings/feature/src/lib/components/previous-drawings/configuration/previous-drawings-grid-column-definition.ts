import { Injectable, OnDestroy } from '@angular/core';
import {
  createColumnOptions,
  createRequiredRule,
  MEPColumnOptions,
  createAsyncRule,
  getDateFormatter,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { DownloadPreviousVersionCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { map, take, takeWhile } from 'rxjs/operators';
import { ScalesService } from '../../../services/scales.service';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PreviousDrawingsGridColumnDefinition implements OnDestroy {
  isAlive = true;
  drawings: Drawing[];
  scalesData: Array<Scale> = [];

  constructor(
    private translocoService: TranslocoService,
    private scalesService: ScalesService,
    private drawingsService: DrawingsService,
    private drawingsFacade: DrawingsFacade
  ) {
    this.scalesService.scales$.pipe(take(1)).subscribe((scaleData) => {
      this.scalesData = scaleData;
    });

    this.drawingsFacade.allActiveAndInactiveDrawings$.pipe(takeWhile(() => this.isAlive)).subscribe((drawings) => {
      this.drawings = drawings;
    });
  }

  get highlighter(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'highlighter',
      dataType: 'string',
      cssClass: 'read-only-cell',
      width: '1%',
    });
  }

  get blank1(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'blank1',
      dataType: 'string',
      cssClass: 'read-only-cell',
      width: '15%',
    });
  }

  get numberText(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'numberText',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.numberText'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      width: '6%',
      calculateCellValue: (rowData) => (rowData?.numberText?.length > 250 ? rowData?.numberText.substr(0, 250) : rowData?.numberText),
    });
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.name'),
      cssClass: 'read-only-cell',
      allowEditing: true,
      allowSearch: true,
      validationRules: [
        createRequiredRule({
          type: 'required',
          trim: true,
          message: this.translocoService.translate('drawingsFeature.newDrawingList.drawingNameRequired'),
        }),
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('drawingsFeature.newDrawingList.uniqueNameValidation'),
          reevaluate: false,
          validationCallback: this.validateUniqueName.bind(this),
        }),
      ],
      width: '15%',
      calculateCellValue: (rowData) => (rowData?.name?.length > 250 ? rowData?.name.substr(0, 250) : rowData?.name),
    });
  }

  get versionText(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'versionText',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.versionText'),
      cssClass: 'read-only-cell',
      sortOrder: 'desc',
      allowSorting: true,
      sortIndex: 0,
      allowEditing: true,
      allowSearch: true,
      width: '6%',
      calculateCellValue: (rowData: Drawing) => {
        // versionNumber may be undefined (old drawings) and versionText might be undefined or blank.  In either case, generate default "V1"
        let versionText = rowData?.versionText;
        if (!versionText) {
          versionText = this.formatVersionText(rowData?.versionNumber ?? 1);
        }

        return versionText;
      },
      calculateSortValue: (rowData: Drawing) => {
        // versionNumber may be undefined (old drawings) and versionText might be undefined or blank.  In either case, generate default "V1"
        let versionText = rowData?.versionText;
        if (!versionText) {
          versionText = this.formatVersionText(rowData?.versionNumber ?? 1);
        }

        return versionText;
      },
    });
  }

  get blank2(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'blank2',
      dataType: 'string',
      cssClass: 'read-only-cell',
      width: '18%',
    });
  }

  get scale(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'scaleId',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.scale'),
      allowEditing: true,
      showEditorAlways: false,
      cssClass: 'editable-dropdown-cell',
      width: '10%',
      lookup: { dataSource: this.scalesData, displayExpr: 'name', valueExpr: 'id' },
      customizeText: (cellInfo) => {
        return cellInfo.valueText || this.translocoService.translate('drawingsFeature.newDrawingList.noScaleSelected');
      },
      editorOptions: {
        disabled: true
      }
    });
  }

  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: getDateFormatter(false, this.translocoService.getActiveLang()),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      width: '8%',
      allowSorting: false,
    });
  }

  get blank3(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'blank3',
      dataType: 'string',
      cssClass: 'read-only-cell',
      width: '5%',
    });
  }

  get downloadPreviousVersion(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'downloadPreviousVersion',
      cssClass: 'read-only-cell',
      width: '11%',
      customCellTemplate: {
        templateName: 'downloadPreviousVersionCelltemplate',
        component: DownloadPreviousVersionCellTemplateComponent,
      },
    });
  }

  get blank4(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'blank4',
      dataType: 'string',
      cssClass: 'read-only-cell',
      width: '1%',
    });
  }


  validateUniqueName(event) {
    const drawingName = this.drawings.find((x) => x.id === event.data.id).name;
    if (drawingName === event.value) return of(true).toPromise();
    return this.drawingsService
      .drawingNameExists(event.data.estimateId, event.value)
      .pipe(map((result) => !result))
      .toPromise();
  }

  formatVersionText(versionNumber: number): string {
    return this.translocoService.translate('drawingsFeature.newDrawingList.versionTextFormat', { versionNumber: versionNumber });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
