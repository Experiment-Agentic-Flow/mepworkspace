import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { ReplaceSizeCellTemplateComponent } from './replace-size-cell-template.component';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EMPTY, of } from 'rxjs';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-replace-size-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-replace-size-cell-template>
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

describe('ReplaceSizeCellTemplateComponent', () => {
  beforeEach(async () => {
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      get selectedLineItem$() {
        return EMPTY;
      },
    };
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxDataGridModule,
        DxTemplateModule,
        NgSelectModule,
        FormsModule,
      ],
      declarations: [ReplaceSizeCellTemplateComponent, WrapperComponent],
      providers: [
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  [
    { id: '1', size: 'size', sizes: null, sizeString: 'size 1/2s' },
    { id: '1', size: 'size', sizes: ['2'], sizeString: 'size 1/2s' },
    { id: '1', size: 'size', sizes: ['2', '3'], sizeString: 'size 1/2s', catalog: Catalog.Custom },
  ].forEach((selectedItemData) => {
    it('should display sizeString property when multiple sizes are not available or selectedItem is a Custom item', fakeAsync(() => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest.spyOn(estimateTakeoffFacade, 'selectedLineItem$', 'get').mockReturnValue(of(selectedItemData as any));

      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataSource = [selectedItemData];
      component.columns = [
        {
          dataField: 'size',
          cellTemplate: 'replaceSizeCellTemplate',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector(
        '#replaceSizeCellTemplate'
      ) as HTMLDivElement;

      expect(cellTemplate.innerHTML.trim()).toContain(selectedItemData.sizeString);
      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(selectedItemData.size);
    }));
  });

  it('should display ngSelect when multiple sizes are available and it is not a Custom item', fakeAsync(() => {
    const selectedItemData = { id: '1', size: 'size', sizes: ['2', '3'], catalog: Catalog.Topaz };
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    jest.spyOn(estimateTakeoffFacade, 'selectedLineItem$', 'get').mockReturnValue(of(selectedItemData as any));

    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource = [selectedItemData];
    component.columns = [
      {
        dataField: 'size',
        cellTemplate: 'replaceSizeCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const ngSelect = fixture.debugElement.nativeElement.querySelector('#sizeSelect');

    expect(ngSelect).toBeDefined();
  }));
});
