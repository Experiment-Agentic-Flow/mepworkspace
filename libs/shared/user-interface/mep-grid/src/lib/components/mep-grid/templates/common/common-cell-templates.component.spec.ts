import { Component, Directive, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
//import { MEPCellNotificationOptions, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { amberCellNotificationOption, greenCellNotificationOption } from '../../options/mep-cell-notification-options';
import { CommonCellTemplatesComponent } from './common-cell-templates.component';
import { CurrencyPipe } from '@angular/common';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-common-cell-templates
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-common-cell-templates>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('CommonCellTemplatesComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot(), CurrencyPipe],
        declarations: [WrapperComponent, CommonCellTemplatesComponent],
        providers: [ CurrencyPipe ]
      }).compileComponents();
    })
  );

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

      expect(cellTemplate.innerText).toEqual('1.1');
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

      expect(cellTemplate.innerText).toEqual('1.12');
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

  describe('currencyCell', () => {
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
          cellTemplate: 'currencyCell',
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
      const currencyPipe = TestBed.inject(CurrencyPipe);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.12,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'currencyCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.title).toEqual(currencyPipe.transform('1.12'));
    }));

    it('should show cell text with two decimal places', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const currencyPipe = TestBed.inject(CurrencyPipe);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          unitPrice: 1.1234,
        },
      ];
      component.columns = [
        {
          dataField: 'unitPrice',
          cellTemplate: 'currencyCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerText).toEqual(currencyPipe.transform('1.12'));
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


  describe('precisionThreeCell', () => {
    it('should have data test tags for precision cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          labor: 1.1234,
        },
      ];
      component.columns = [
        {
          dataField: 'labor',
          cellTemplate: 'precisionThreeCell',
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
        {
          labor: 1.123,
        },
      ];
      component.columns = [
        {
          dataField: 'labor',
          cellTemplate: 'precisionThreeCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.title).toEqual('1.123');
    }));

    it('should show cell text with three decimal places', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          labor: 1.1234,
        },
      ];
      component.columns = [
        {
          dataField: 'labor',
          cellTemplate: 'precisionThreeCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerText).toEqual('1.123');
    }));

    describe('isCellManuallyChanged', () => {
      it('should add cell manually changed class if cell value manually changed and grouping not applied', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;
        component.dataSource = [
          {
            labor: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'labor',
            cellTemplate: 'precisionThreeCell',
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
            labor: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'labor',
            cellTemplate: 'precisionThreeCell',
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
            labor: 1.1234,
          },
        ];
        component.columns = [
          {
            dataField: 'labor',
            cellTemplate: 'precisionThreeCell',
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
});
