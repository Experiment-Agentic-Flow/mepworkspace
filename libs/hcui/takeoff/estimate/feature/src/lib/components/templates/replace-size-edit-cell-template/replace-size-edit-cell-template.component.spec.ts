import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { ReplaceSizeEditCellTemplateComponent } from './replace-size-edit-cell-template.component';

describe('ReplaceSizeEditCellTemplateComponent', () => {
  let component: ReplaceSizeEditCellTemplateComponent;
  let fixture: ComponentFixture<ReplaceSizeEditCellTemplateComponent>;

  beforeEach(async () => {
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      get selectedLineItem$() {
        return EMPTY;
      },
      setSelectedLineItemSize() {},
    };
    await TestBed.configureTestingModule({
      declarations: [ReplaceSizeEditCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [
        ReplaceSizeEditCellTemplateComponent,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplaceSizeEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set "selectedItemData" to value of "selectedLineItem$" from EstimateTakeoffFacade', () => {
    const estimateLineItem: EstimateLineItem = <EstimateLineItem>{ id: '1' };
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    jest.spyOn(estimateTakeoffFacade, 'selectedLineItem$', 'get').mockReturnValue(of(estimateLineItem));

    const fixture = TestBed.createComponent(ReplaceSizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedItemData).toEqual(estimateLineItem);
  });

  it('should call "setSelectedLineItemSize" from EstimateTakeoffFacade on onSizeChanged and set sizeString', () => {
    const size = { value: '1/4' };
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const setSelectedLineItemSizeSpy = jest.spyOn(estimateTakeoffFacade, 'setSelectedLineItemSize');

    const fixture = TestBed.createComponent(ReplaceSizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onSizeChanged(size);

    expect(setSelectedLineItemSizeSpy).toHaveBeenCalledTimes(1);
    expect(setSelectedLineItemSizeSpy).toHaveBeenCalledWith(size.value);
  });

  [
    {
      selectedItemData: null,
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: null },
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: ['2'] },
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: ['2', '3'], catalog: Catalog.Custom },
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: ['2', '3'], catalog: Catalog.Topaz },
      expectedResult: true,
    },
  ].forEach((testCase) => {
    it('should set "showMultipleSizes" to true if selectedItem has multiple sizes and it is not a Custom item and to false otherwise', () => {
      const estimateLineItem: EstimateLineItem = <EstimateLineItem>{ id: '1' };
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest
        .spyOn(estimateTakeoffFacade, 'selectedLineItem$', 'get')
        .mockReturnValue(of(testCase.selectedItemData as EstimateLineItem));

      const fixture = TestBed.createComponent(ReplaceSizeEditCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.showMultipleSizes).toEqual(testCase.expectedResult);
    });
  });
});
