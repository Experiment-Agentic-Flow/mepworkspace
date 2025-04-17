import { Component, Directive, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { amberCellNotificationOption, MEPCellNotificationOptions } from '../../options/mep-cell-notification-options';
import { MEPTimeFormattedTooltipDirective } from '../mep-time-formatted-tooltip.directive';
import { CommonCellTemplatesComponent } from './common-cell-templates.component';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-common-cell-templates
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-common-cell-templates>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

let notificationOption = null;
@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
  standalone: false
})
export class MEPCellNotificationDirective {
  @Input() set notificationOption(value: MEPCellNotificationOptions) {
    notificationOption = value;
  }
}

describe('CommonCellTemplatesComponent', () => {
  beforeEach(waitForAsync(() => {
    notificationOption = null;

    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
          preloadLangs: true,
        }),
        TranslocoLocaleModule,
      ],
      providers: [provideTranslocoLocale()],
      declarations: [WrapperComponent, CommonCellTemplatesComponent, MEPCellNotificationDirective, MEPTimeFormattedTooltipDirective],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('defaultCell', () => {
    it('should have data test tags for default cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          itemDescription: 'itemDescription',
        },
      ];
      component.columns = [
        {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('itemDescription');
    }));

    it('should show cell text tooltip for default cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          itemDescription: 'itemDescription',
        },
      ];
      component.columns = [
        {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.title).toEqual('itemDescription');
    }));

    it("should truncate cell text if cell text does't fit", fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          itemDescription: 'itemDescription',
        },
      ];
      component.columns = [
        {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.classList).toContain('text-truncate');
    }));

    describe('isCellManuallyChanged', () => {
      it('should add cell manually changed class if cell value manually changed and grouping not applied', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            itemDescription: 'itemDescription',
          },
        ];
        component.columns = [
          {
            dataField: 'itemDescription',
            cellTemplate: 'defaultCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => true };
        component.isGroupingApplied = false;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).toContain('cell-value-manually-changed');
      }));

      it('should add not cell manually changed class if grouping applied eventhough cell value manually changed', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            itemDescription: 'itemDescription',
          },
        ];
        component.columns = [
          {
            dataField: 'itemDescription',
            cellTemplate: 'defaultCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => true };
        component.isGroupingApplied = true;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
      }));

      it('should add not cell manually changed class if cell value is not manually changed', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            itemDescription: 'itemDescription',
          },
        ];
        component.columns = [
          {
            dataField: 'itemDescription',
            cellTemplate: 'defaultCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => false };
        component.isGroupingApplied = false;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
      }));
    });
  });

  describe('precisionOneCell', () => {
    it('should have data test tags for precision cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.1234,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'precisionOneCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('unitPrice');
    }));

    it('should show cell text tooltip for precision cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.12,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'precisionOneCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.title).toEqual('1.1');
    }));

    it('should show cell text with one decimal place', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.1234,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'precisionOneCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerHTML).toContain('1.1');
    }));

    describe('isCellManuallyChanged', () => {
      it('should add cell manually changed class if cell value manually changed and grouping not applied', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            unitPrice: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'unitPrice',
            cellTemplate: 'precisionOneCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => true };
        component.isGroupingApplied = false;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).toContain('cell-value-manually-changed');
      }));

      it('should add not cell manually changed class if grouping applied eventhough cell value manually changed', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            unitPrice: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'unitPrice',
            cellTemplate: 'precisionOneCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => true };
        component.isGroupingApplied = true;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
      }));

      it('should add not cell manually changed class if cell value is not manually changed', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            unitPrice: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'unitPrice',
            cellTemplate: 'precisionOneCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => false };
        component.isGroupingApplied = false;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
      }));
    });
  });

  describe('precisionTwoCell', () => {
    it('should have data test tags for precision cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.1234,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'precisionTwoCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('unitPrice');
    }));

    it('should show cell text tooltip for precision cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.12,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'precisionTwoCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.title).toEqual('1.12');
    }));

    it('should show cell text with two decimal places', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.1234,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'precisionTwoCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerHTML).toContain('1.12');
    }));

    describe('isCellManuallyChanged', () => {
      it('should add cell manually changed class if cell value manually changed and grouping not applied', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            unitPrice: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'unitPrice',
            cellTemplate: 'precisionTwoCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => true };
        component.isGroupingApplied = false;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).toContain('cell-value-manually-changed');
      }));

      it('should add not cell manually changed class if grouping applied eventhough cell value manually changed', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            unitPrice: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'unitPrice',
            cellTemplate: 'precisionTwoCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => true };
        component.isGroupingApplied = true;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
      }));

      it('should add not cell manually changed class if cell value is not manually changed', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            unitPrice: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'unitPrice',
            cellTemplate: 'precisionTwoCell',
          },
        ];
        component.extensionMethods = { isCellManuallyChanged: () => false };
        component.isGroupingApplied = false;
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
      }));
    });
  });

  [
    { templateName: 'precisionThreeCell', item: { labor: 1.123 }, expectedToolTip: '1.123' },
    {
      templateName: 'mepTimeFormattedTooltip', item: { labor: 1.123, laborQuantity: 1 },
      expectedToolTip: '1.123 (1 sharedEstimatingUserInterfaceDirectives.hour 7.38 sharedEstimatingUserInterfaceDirectives.min) sharedEstimatingUserInterfaceDirectives.per 1'
    }
  ].forEach((cellTemplateTestValue) => {
    describe(`${cellTemplateTestValue.templateName}`, () => {
      it('should have data test tags for precision cell template', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          cellTemplateTestValue.item
        ];
        component.columns = [
          {
            dataField: 'labor',
            cellTemplate: cellTemplateTestValue.templateName,
          },
        ];
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
        expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('labor');
      }));

      it('should show cell text tooltip for precision cell template', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          cellTemplateTestValue.item
        ];
        component.columns = [
          {
            dataField: 'labor',
            cellTemplate: cellTemplateTestValue.templateName,
          },
        ];
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.title).toEqual(cellTemplateTestValue.expectedToolTip);
      }));

      it('should show cell text with three decimal places', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          cellTemplateTestValue.item
        ];
        component.columns = [
          {
            dataField: 'labor',
            cellTemplate: cellTemplateTestValue.templateName,
          },
        ];
        fixture.detectChanges();
        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

        expect(cellTemplate.innerHTML).toContain('1.123');
      }));

      describe('isCellManuallyChanged', () => {
        it('should add cell manually changed class if cell value manually changed and grouping not applied', fakeAsync(() => {
          const fixture = TestBed.createComponent(WrapperComponent);
          const component = fixture.componentInstance;
          component.dataSource = [
            cellTemplateTestValue.item
          ];
          component.columns = [
            {
              dataField: 'labor',
              cellTemplate: cellTemplateTestValue.templateName,
            },
          ];
          component.extensionMethods = { isCellManuallyChanged: () => true };
          component.isGroupingApplied = false;
          fixture.detectChanges();
          tick(100);

          const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

          expect(cellTemplate.classList).toContain('cell-value-manually-changed');
        }));

        it('should add not cell manually changed class if grouping applied even though cell value manually changed', fakeAsync(() => {
          const fixture = TestBed.createComponent(WrapperComponent);
          const component = fixture.componentInstance;
          component.dataSource = [
            cellTemplateTestValue.item
          ];
          component.columns = [
            {
              dataField: 'labor',
              cellTemplate: cellTemplateTestValue.templateName,
            },
          ];
          component.extensionMethods = { isCellManuallyChanged: () => true };
          component.isGroupingApplied = true;
          fixture.detectChanges();
          tick(100);

          const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

          expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
        }));

        it('should add not cell manually changed class if cell value is not manually changed', fakeAsync(() => {
          const fixture = TestBed.createComponent(WrapperComponent);
          const component = fixture.componentInstance;
          component.dataSource = [
            cellTemplateTestValue.item
          ];
          component.columns = [
            {
              dataField: 'labor',
              cellTemplate: cellTemplateTestValue.templateName,
            },
          ];
          component.extensionMethods = { isCellManuallyChanged: () => false };
          component.isGroupingApplied = false;
          fixture.detectChanges();
          tick(100);

          const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

          expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
        }));
      });
    });
  });

  describe('groupedHeaderCell', () => {
    it('should have data test tags for grouped header cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          itemDescription: 'Item Description',
        },
      ];
      component.columns = [
        {
          dataField: 'itemDescription',
          groupCellTemplate: 'groupedHeaderCell',
          groupIndex: 0,
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-group-header').value).toEqual('itemDescription');
      expect(cellTemplate.attributes.getNamedItem('data-test-group-value').value).toEqual('Item Description');
    }));
  });

  describe('imageCell', () => {
    it('should have cell value as image src for image cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          thumbnailPath: 'thumbnailImage.png',
        },
      ];
      component.columns = [
        {
          dataField: 'thumbnailPath',
          cellTemplate: 'imageCell',
        },
      ];
      fixture.detectChanges();
      tick(100);
      const cellTemplate = fixture.debugElement.nativeElement.querySelector('img');
      expect(cellTemplate.src).toContain('thumbnailImage.png');
    }));
  });

  [
    { cellTemplateName: 'defaultCell' },
    { cellTemplateName: 'precisionOneCell' },
    { cellTemplateName: 'precisionTwoCell' },
    { cellTemplateName: 'precisionThreeCell' },
  ].forEach((testCase) => {
    describe(`${testCase.cellTemplateName} notifications`, () => {
      let fixture;
      let component;
      beforeEach(() => {
        fixture = TestBed.createComponent(WrapperComponent);
        component = fixture.componentInstance;
        component.dataSource = [{ field: 'value' }];
        component.columns = [
          {
            dataField: 'field',
            cellTemplate: testCase.cellTemplateName,
          },
        ];
      });
      it('should show the specified cell notification when notification options are provided', async () => {
        component.extensionMethods = { showCellNotification: () => amberCellNotificationOption };
        fixture.detectChanges();
        await fixture.whenStable();

        const cellTemplateB = fixture.debugElement.nativeElement.querySelector(
          '.dx-template-wrapper'
        ) as HTMLDivElement;
        expect(cellTemplateB.hasAttribute('mepCellNotification')).toBeTrue();
        expect(notificationOption).toEqual(amberCellNotificationOption);
      });

      it('should NOT show cell notification when notification options are not provided', async () => {
        component.extensionMethods = { showCellNotification: () => { } };
        fixture.detectChanges();
        await fixture.whenStable();
        expect(notificationOption).toBeUndefined();
      });
    });
  });

  describe('getUnitPath', () => {
    let component;
    beforeEach(() => {
      component = new CommonCellTemplatesComponent();
    });

    [null, undefined].forEach((value) => {
      it(`should return default path when column is ${value}`, () => {
        expect(component.getUnitPath(value)).toBe('laborQuantity');
      });
    });

    it('should return default path when column has no dataField property', () => {
      const column = { someOtherProp: 'value' };
      expect(component.getUnitPath(column)).toBe('laborQuantity');
    });

    it('should return default path when column dataField is not in the pathMap', () => {
      const column = { dataField: 'unknownField' };
      expect(component.getUnitPath(column)).toBe('laborQuantity');
    });

    [
      { dataField: 'customLabor', expected: 'laborQuantity' },
      { dataField: 'laborHours', expected: 'laborQuantity' },
      { dataField: 'itemProps.laborHours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.labor2Hours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.labor3Hours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaNormal', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaDifficult', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaVeryDifficult', expected: 'itemProps.laborQuantity' }
    ].forEach(test => {
      it('should return mapped path for known dataFields', () => {
        const column = { dataField: test.dataField };
        expect(component.getUnitPath(column)).toBe(test.expected);
      });
    });
  });
});
