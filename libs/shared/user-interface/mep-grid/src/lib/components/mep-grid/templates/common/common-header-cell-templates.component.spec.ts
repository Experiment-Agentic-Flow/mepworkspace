import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { CommonHeaderCellTemplatesComponent } from './common-header-cell-templates.component';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="[]" [columns]="columns">
    <mep-common-header-cell-templates [currencySymbol]="currencySymbol"></mep-common-header-cell-templates>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  currencySymbol: string;
  columns = [];
}

describe('CommonHeaderCellTemplatesComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WrapperComponent, CommonHeaderCellTemplatesComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('defaultHeaderCell', () => {
    it('should have data test tags for default header cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.columns = [
        {
          dataField: 'itemDescription',
          headerCellTemplate: 'defaultHeaderCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const headerCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;

      expect(headerCellTemplate.attributes.getNamedItem('data-test-header').value).toEqual('itemDescription');
    }));

    it('should set text align for default header cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.columns = [
        {
          dataField: 'itemDescription',
          alignment: 'left',
          headerCellTemplate: 'defaultHeaderCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const headerCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;

      expect(headerCellTemplate.style.textAlign).toEqual('left');
    }));

    it('should show column caption as header cell template text', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.columns = [
        {
          dataField: 'itemDescription',
          caption: 'Item Description',
          headerCellTemplate: 'defaultHeaderCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const headerCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;

      expect(headerCellTemplate.innerHTML).toContain('Item Description');
    }));
  });

  describe('currencyHeaderCell', () => {
    it('should have data test tags for currency header cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.columns = [
        {
          dataField: 'unitPrice',
          headerCellTemplate: 'currencyHeaderCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const headerCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;

      expect(headerCellTemplate.attributes.getNamedItem('data-test-header').value).toEqual('unitPrice');
    }));

    it('should set text align for currency header cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.columns = [
        {
          dataField: 'unitPrice',
          alignment: 'right',
          headerCellTemplate: 'currencyHeaderCell',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const headerCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;

      expect(headerCellTemplate.style.textAlign).toEqual('right');
    }));

    it('should show column caption with currency symbol as header cell template text', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.columns = [
        {
          dataField: 'unitPrice',
          caption: 'Price',
          headerCellTemplate: 'currencyHeaderCell',
        },
      ];
      component.currencySymbol = '$';
      fixture.detectChanges();
      tick(100);

      const headerCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;

      expect(headerCellTemplate.innerHTML).toContain('Price ($)');
    }));
  });
});
