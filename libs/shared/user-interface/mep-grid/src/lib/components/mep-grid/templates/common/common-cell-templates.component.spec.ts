import {
  Component,
  provideNgReflectAttributes,
  provideZoneChangeDetection,
  ChangeDetectionStrategy,
} from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { MepGridCellComponent } from '../mep-grid-cell.component';
import { CommonCellTemplatesComponent } from './common-cell-templates.component';

import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent } from 'ng-mocks';
import { provideTranslocoLocale, provideTranslocoLocaleConfig, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-common-cell-templates [extensionMethods]="extensionMethods"></mep-common-cell-templates>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('CommonCellTemplatesComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        CommonCellTemplatesComponent,
        MepGridCellComponent,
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
      providers: [provideTranslocoLocale(), provideZoneChangeDetection(), provideNgReflectAttributes()],
      declarations: [WrapperComponent],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Cell Templates', () => {
    it('should display cell component', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      tick(100);
    }));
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
    fit('should have cell value as image src for image cell template', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [
        {
          thumbnailPath: 'thumbnailImage.png',
          price: 0,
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
