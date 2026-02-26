import { ComponentFixture, TestBed } from "@angular/core/testing";
import { IndustrySwitcherPopupFooterComponent } from "./industry-switcher-popup-footer.component";
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { of } from "rxjs";

describe('IndustrySwitcherPopupFooterComponent', () => {
     let component: IndustrySwitcherPopupFooterComponent;
      let fixture: ComponentFixture<IndustrySwitcherPopupFooterComponent>;
      let mockSxMobileProjectFacade: Partial<SxmobileProjectsFacade>;
      let projectsFacadeSpy: jest.Mocked<SxmobileProjectsFacade>;
    
      beforeEach(async () => {
        projectsFacadeSpy = {
            allProductsTotalItems$: of(10)
          } as jest.Mocked<SxmobileProjectsFacade>;
        await TestBed.configureTestingModule({
          declarations: [IndustrySwitcherPopupFooterComponent],
          providers: [
            {
              provide: SxmobileProjectsFacade,
              useFactory: () => projectsFacadeSpy,
            },
        provideZoneChangeDetection()
      ],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
        }).compileComponents();
    
        fixture = TestBed.createComponent(IndustrySwitcherPopupFooterComponent);
        component = fixture.componentInstance;
        mockSxMobileProjectFacade = TestBed.inject(SxmobileProjectsFacade);
        fixture.detectChanges();
      });

      
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  
    it('should initialize totalItems$ on ngOnInit', () => {
      component.ngOnInit();
      component.totalItems$.subscribe(totalItems => {
        expect(totalItems).toBe(10);
      });
    });

    it('should emit resultsShown when showResultsBtnClick is called', () => {
      jest.spyOn(component.resultsShown, 'emit');
  
      component.showResultsBtnClick();
  
      expect(component.resultsShown.emit).toHaveBeenCalled();
    });
  
    it('should emit closePopUp when cancelBtnClick is called', () => {
      jest.spyOn(component.closePopUp, 'emit');
  
      component.cancelBtnClick();
  
      expect(component.closePopUp.emit).toHaveBeenCalled();
    });
  });