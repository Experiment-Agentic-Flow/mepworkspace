import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseActionsCellTemplateComponent } from './response-actions-cell-template.component';
import { PriceRequestDetails } from '../../../../../../model/src/lib/models/price-request-details.model';
import { MockService } from 'ng-mocks';
import { AltItem } from '@hcworkspace/sxui/job-analysis/model';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('PriceRequestListGridComponent', () => {
  let component: ResponseActionsCellTemplateComponent;
  let fixture: ComponentFixture<ResponseActionsCellTemplateComponent>;
  const routerStub = MockService(Router);
  const crossReferenceMockData = {
    jobId: "4232132321",
    id: 1001,
    qty: 2314,
    reqUpc: 119,
    reqManufacturer: "Industry-1",
    parentRequestManufacturer: "Industry-1",
    reqManufacturerCatalogCode: "ABCD",
    alt: 4,
    resUpc: 12345,
    resManufacturer: "ArlingtonIndustries",
    parentResponseManufacturer: "ArlingtonIndustries",
    resManufacturerCatalogCode: "SG38",
    description: "1/4 Saddle Grip-1",
    price: 14,
    uom: "M",
    matchStatus: "Main Price",
    parentMatchStatus: "Main Price",
    responseStatus: "Alternate Match",
    parentResponseStatus: "Alternate Match",
  } as PriceRequestDetails;

  const altItemsMockData = [
    {
      id: 11,
      resUpc: 12345,
      resManufacturer: "ArlingtonIndustries",
      resManufacturerCatalogCode: "SG38",
      description: "1/8 Saddle Grip",
      price: 54,
      uom: "M",
    },
  ] as AltItem[];

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [ResponseActionsCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResponseActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCrossReferenceClick', () => {

    it(`should show alternate list grid view`, () => {
      const fixture = TestBed.createComponent(ResponseActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onCrossReferenceClick(crossReferenceMockData, altItemsMockData);
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetails/alternateItemManagement'], {
        state: {
          data: crossReferenceMockData,
        },
      });
    });

    it(`should show alternate list grid view with add alternate item view`, () => {
      const fixture = TestBed.createComponent(ResponseActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onCrossReferenceClick(crossReferenceMockData, []);
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetails/alternateItemManagement'], {
        state: {
          data: crossReferenceMockData,
        },
      });
    });
  });
});
