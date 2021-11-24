import { Injectable, OnDestroy } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  DiscountMultiplierCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
  QuantityCellTemplateComponent,
  SourceCellTemplateComponent,
  WorkBreakdownCellTemplateComponent,
  WorkBreakdownEditCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { combineLatest } from 'rxjs';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';

@Injectable()
export class TakeoffItemToReplaceGridColumnDefinition implements OnDestroy {
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];

  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    combineLatest([this.stateService.isFeatureProWbsEnabled$, this.stateService.estimateWbsTrees$])
      .pipe(
        filter(([isFeatureProWbsEnabled, wbsTrees]) => isFeatureProWbsEnabled && wbsTrees && wbsTrees.length > 0),
        takeWhile(() => this.isAlive)
      )
      .subscribe(([_, wbsTrees]) => {
        this.workBreakdownExtendedColumns = wbsTrees.map((tree) => {
          return createColumnOptions({
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            customCellTemplate: {
              templateName: 'wbsAuditTrailExtendedCellTemplate',
              component: WbsAuditTrailExtendedCellTemplateComponent,
            },
            customEditCellTemplate: {
              templateName: 'wbsExtendedEditCellTemplate',
              component: WbsExtendedEditCellTemplateComponent,
            },
            minWidth: 100,
          });
        });
      });

    // when isFeatureProWbsEnabled: hide the existing WBS column used for Base to avoid duplication
    this.stateService.isFeatureProWbsEnabled$.pipe(take(1)).subscribe((isFeatureProWbsEnabled) => {
      this.workBreakdown.visible = !isFeatureProWbsEnabled;
      //use a different dataField name to avoid duplicate error. The same dataField is already added as part of the work to add WBS columns dynamically
      //will be removed after WBS Pro release using HON-11021
      if (isFeatureProWbsEnabled) {
        this.workBreakdown.dataField = 'wbsProNotUsedColumn';
      }
    });

    // display the Origin column when isAutomaticFittingsEnabled is enabled
    this.stateService.isAutomaticFittingsEnabled$.pipe(take(1)).subscribe((isAutomaticFittings) => {
      this.origin.visible = isAutomaticFittings;
    })

    this.stateService.featureLineItemAttachments$.subscribe(isAttachmentsEnabled => {
      this.attachments.visible = isAttachmentsEnabled;
    });
  }

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('estimateTakeoff.grid.source'),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
    calculateFilterExpression: this.catalogFilterExpression,
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    width: 300,
  });

  workBreakdown = createColumnOptions({
    dataField: 'workBreakdown1',
    caption: this.translocoService.translate('estimateTakeoff.grid.workBreakdown'),
    customCellTemplate: {
      templateName: 'workBreakdownTemplate',
      component: WorkBreakdownCellTemplateComponent,
    },
    customEditCellTemplate: {
      templateName: 'workBreakdownEditTemplate',
      component: WorkBreakdownEditCellTemplateComponent,
    },
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
  });

  quantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('estimateTakeoff.grid.quantity'),
    customCellTemplate: {
      templateName: 'quantityTemplate',
      component: QuantityCellTemplateComponent,
    },
    editorOptions: { format: '#0.00', step: 0, showClearButton: true },
    validationRules: [
      createCustomRule({
        message: this.translocoService.translate('estimateTakeoff.assemblyQuantityMessage'),
        ignoreEmptyValue: false,
        reevaluate: true,
        validationCallback: this.validateAssemblyQuantity,
      }),
      createRangeRule({
        max: 9999999999.999,
        min: -9999999999.999,
        message: this.translocoService.translate('estimateTakeoff.quantityMessage'),
      }),
    ],
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('estimateTakeoff.grid.discountMultiplier'),
    customCellTemplate: {
      templateName: 'discountMultiplierTemplate',
      component: DiscountMultiplierCellTemplateComponent,
    },
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
  });

  pricePerUnit = createColumnOptions({
    dataField: 'priceLaborUnit',
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
    customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('estimateTakeoff.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
  });

  drawing = createColumnOptions({
    dataField: 'drawingName',
    caption: this.translocoService.translate('estimateTakeoff.grid.drawing'),
  });

  attachments = createColumnOptions({
    dataField: 'attachments',
    caption: this.translocoService.translate('estimateTakeoff.grid.attachments'),
  });

  origin = createColumnOptions({
    dataField: 'origin',
    caption: this.translocoService.translate('estimateTakeoff.grid.origin'),
  });

  validateAssemblyQuantity(eventArg) {
    if (eventArg.data.isAssembly && eventArg.value === 0) {
      return false;
    }
    return true;
  }

  catalogFilterExpression(value) {
    return value === Catalog.CustomAssembly || value === Catalog.Custom
      ? [['Catalog', '=', Catalog.Custom], 'and', ['IsAssembly', '=', value === Catalog.CustomAssembly]]
      : ['Catalog', '=', value];
  }

  //returns the WorkBreakdown field with first letter lowercase: workBreakdownx
  formatWbsField(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
