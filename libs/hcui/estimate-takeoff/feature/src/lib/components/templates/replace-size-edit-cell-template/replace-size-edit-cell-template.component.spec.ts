import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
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
      declarations: [ReplaceSizeEditCellTemplateComponent],
      providers: [
        ReplaceSizeEditCellTemplateComponent,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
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
    spyOnProperty(estimateTakeoffFacade, 'selectedLineItem$').and.returnValue(of(estimateLineItem));

    const fixture = TestBed.createComponent(ReplaceSizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedItemData).toEqual(estimateLineItem);
  });

  it('should call "setSelectedLineItemSize" from EstimateTakeoffFacade on onSizeChanged', () => {
    const size = '1/4';
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const setSelectedLineItemSizeSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItemSize');

    const fixture = TestBed.createComponent(ReplaceSizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onSizeChanged(size);

    expect(setSelectedLineItemSizeSpy).toHaveBeenCalledTimes(1);
    expect(setSelectedLineItemSizeSpy).toHaveBeenCalledWith(size);
  });
});
