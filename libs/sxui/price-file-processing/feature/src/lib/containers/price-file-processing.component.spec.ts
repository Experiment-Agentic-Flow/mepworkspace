import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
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
      declarations: [PriceFileProcessingComponent, MockComponent(MEPGridComponent)],
      imports: [TranslocoTestingModule],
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


describe('onUploadClick', () => {
    it(`should open upload popup`, () => {
      const fixture = TestBed.createComponent(PriceFileProcessingComponent);
      const component = fixture.componentInstance;

      component.onUploadClick();
    });
  });
})