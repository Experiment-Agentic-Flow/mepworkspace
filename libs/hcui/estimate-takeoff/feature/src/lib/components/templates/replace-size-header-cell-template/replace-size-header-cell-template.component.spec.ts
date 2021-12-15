import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EMPTY, of } from 'rxjs';

import { ReplaceSizeHeaderCellTemplateComponent } from './replace-size-header-cell-template.component';

describe('ReplaceSizeHeaderCellTemplateComponent', () => {
  let component: ReplaceSizeHeaderCellTemplateComponent;
  let fixture: ComponentFixture<ReplaceSizeHeaderCellTemplateComponent>;

  beforeEach(async () => {
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      get selectedLineItem$() {
        return EMPTY;
      },
    };
    await TestBed.configureTestingModule({
      declarations: [ReplaceSizeHeaderCellTemplateComponent],
      providers: [
        ReplaceSizeHeaderCellTemplateComponent,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplaceSizeHeaderCellTemplateComponent);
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

    const fixture = TestBed.createComponent(ReplaceSizeHeaderCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedItemData).toEqual(estimateLineItem);
  });
});
