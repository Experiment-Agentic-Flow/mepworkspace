import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersPopupFooterComponent } from './filters-popup-footer.component';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

describe('FiltersPopupFooterComponent', () => {
  let component: FiltersPopupFooterComponent;
  let fixture: ComponentFixture<FiltersPopupFooterComponent>;
  let mockSxMobileProjectFacade: Partial<SxmobileProjectsFacade>;
  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {});
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const mockPopupControlService = {
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [FiltersPopupFooterComponent],
      providers: [
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
        { provide: PopupControlService, useValue: mockPopupControlService },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersPopupFooterComponent);
    component = fixture.componentInstance;
    mockSxMobileProjectFacade = TestBed.inject(SxmobileProjectsFacade);
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup with correct arguments when showResults is called', () => {
    component.showResults();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupTypes.Filters);
  });

  it('should call clearAllFilters and emit loadProducts when clearAllFilters is called', () => {
    jest.spyOn(component.loadProducts, 'emit');
    const clearAllFiltersSpy = jest.spyOn(mockSxMobileProjectFacade, 'clearAllFilters');
    component.clearAllFilters();
    expect(clearAllFiltersSpy).toHaveBeenCalled();
    expect(component.loadProducts.emit).toHaveBeenCalledWith(true);
  });
});
