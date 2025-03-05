import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersPopupFooterComponent } from './filters-popup-footer.component';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('FiltersPopupFooterComponent', () => {
  let component: FiltersPopupFooterComponent;
  let fixture: ComponentFixture<FiltersPopupFooterComponent>;
  let mockSxMobileProjectFacade: Partial<SxmobileProjectsFacade>;
  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {});

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FiltersPopupFooterComponent],
      providers: [
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersPopupFooterComponent);
    component = fixture.componentInstance;
    mockSxMobileProjectFacade = TestBed.inject(SxmobileProjectsFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
