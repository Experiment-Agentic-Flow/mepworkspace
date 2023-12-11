import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PriceFileProcessingComponent } from './price-file-processing.component';

describe('PriceFileProcessingComponent', () => {
  let component: PriceFileProcessingComponent;
  let fixture: ComponentFixture<PriceFileProcessingComponent>;
  const priceFileProcessingFacadeStub = MockService(PriceFileProcessingFacade, {
    openPriceFileUploadPopUp: () => {},
    closePriceFileUploadPopUp: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PriceFileProcessingComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } }},
        { provide: PriceFileProcessingFacade, useFactory: () => priceFileProcessingFacadeStub },
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  describe('onUploadClick', () => {
    it(`should open upload popup`, () => {
      const fixture = TestBed.createComponent(PriceFileProcessingComponent);
      const component = fixture.componentInstance;

      component.onUploadClick();
    });
  });
})