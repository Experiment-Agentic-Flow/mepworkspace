import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrossReferenceListGridComponent } from './cross-reference-list-grid.component';
import { MockService } from 'ng-mocks';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { EMPTY, of } from 'rxjs';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

describe('CrossReferenceListGridComponent', () => {
  let component: CrossReferenceListGridComponent;
  let fixture: ComponentFixture<CrossReferenceListGridComponent>;
  const crossReferenceMockData = {
    qty: 2314,
    reqUpc: 119,
    reqManufacturer: "Industry-1",
    reqManufacturerCatalogCode: "ABCD",
    alt: 100,
    resUpc: 12345,
    resManufacturer: "ArlingtonIndustries",
    resManufacturerCatalogCode: "SG38",
    description: "1/8 Saddle Grip",
    price: "$54.84",
    uom: "M",
    matchStatus: "Main Price",
    responseStatus: "Alternate Match"
  } as PriceRequestDetails;

  beforeEach(async () => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      openCrossReferencePopUp: () => { },
      closeCrossReferencePopUp: () => { },
      crossReferencePopUpData$: EMPTY,
    })
    await TestBed.configureTestingModule({
      declarations: [CrossReferenceListGridComponent],
      providers: [
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(CrossReferenceListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCrossReferencePopUpClose', () => {
    it(`should close cross reference popup`, () => {
      const fixture = TestBed.createComponent(CrossReferenceListGridComponent);
      const component = fixture.componentInstance;

      component.onCrossReferencePopUpClose();
    });
  });

  it('load cross refrence pop data', () => {
    const jobAnalysisFacade = TestBed.inject(JobAnalysisFacade);
    jobAnalysisFacade.crossReferencePopUpData$ = of(crossReferenceMockData);

    const fixture = TestBed.createComponent(CrossReferenceListGridComponent);
    fixture.detectChanges();
    jobAnalysisFacade.crossReferencePopUpData$.subscribe((res: any) => {
      expect(res).toEqual(crossReferenceMockData);
    });
  });
  
  it('should show add alternate items Component', () => {
    const fixture = TestBed.createComponent(CrossReferenceListGridComponent);
    const component = fixture.componentInstance;
    component.showAddItemView(true);
    expect(component.isAddItemView).toEqual(true); 
  });
});
