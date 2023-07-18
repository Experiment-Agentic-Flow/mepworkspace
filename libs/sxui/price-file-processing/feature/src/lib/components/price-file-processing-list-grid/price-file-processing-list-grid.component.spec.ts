import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PriceFileProcessingListGridComponent } from './price-file-processing-list-grid.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PriceFileProcessingListGridComponent', () => {
  let component: PriceFileProcessingListGridComponent;
  let fixture: ComponentFixture<PriceFileProcessingListGridComponent>;
  const priceFileProcessingFacadeStub = MockService(PriceFileProcessingFacade, {
    openPriceFileUploadPopUp: () => {},
    closePriceFileUploadPopUp: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PriceFileProcessingListGridComponent ],
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } }},
        { provide: PriceFileProcessingFacade, useFactory: () => priceFileProcessingFacadeStub }
      ]

    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onUploadClick', () => {
    it(`should open upload popup`, () => {
      const fixture = TestBed.createComponent(PriceFileProcessingListGridComponent);
      const component = fixture.componentInstance;

      component.onUploadClick();
    });
  });
});
