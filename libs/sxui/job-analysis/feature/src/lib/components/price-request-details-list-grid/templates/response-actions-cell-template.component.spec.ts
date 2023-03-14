import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseActionsCellTemplateComponent } from './response-actions-cell-template.component';
import { PriceRequestDetails } from '../../../../../../model/src/lib/models/price-request-details.model';
import { MockService } from 'ng-mocks';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { EMPTY } from 'rxjs';

describe('PriceRequestListGridComponent', () => {
  let component: ResponseActionsCellTemplateComponent;
  let fixture: ComponentFixture<ResponseActionsCellTemplateComponent>;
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

  const altItemsMockData= [
    {
        "id": 11,
        "qty": null,
        "reqUpc": null,
        "reqManufacturer": "",
        "reqManufacturerCatalogCode": "",
        "alt": null,
        "resUpc": 12345,
        "resManufacturer": "ArlingtonIndustries",
        "resManufacturerCatalogCode": "SG38",
        "description": "1/8 Saddle Grip",
        "price": "$54.84",
        "uom": "M",
        "matchStatus": "",
        "responseStatus": ""
    }
  ]

  const mockRequest1 = {
    flag: true,
    data: crossReferenceMockData,
  };
  beforeEach(async () => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      openCrossReferencePopUp: () => { },
      closeCrossReferencePopUp: () => { },
      crossReferencePopUpData$: EMPTY,
    })
    await TestBed.configureTestingModule({
      declarations: [ ResponseActionsCellTemplateComponent ],
      providers: [
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResponseActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCrossReferenceClick', () => {
    
    it(`should open cross reference popup`, () => {
      const fixture = TestBed.createComponent(ResponseActionsCellTemplateComponent);
      const component = fixture.componentInstance;

      component.onCrossReferenceClick(crossReferenceMockData,altItemsMockData);
    });

    it(`should open cross reference popup with add alternate Item screen`, () => {
      const fixture = TestBed.createComponent(ResponseActionsCellTemplateComponent);
      const component = fixture.componentInstance;

      component.onCrossReferenceClick(crossReferenceMockData,[]);
    });
  });
});
