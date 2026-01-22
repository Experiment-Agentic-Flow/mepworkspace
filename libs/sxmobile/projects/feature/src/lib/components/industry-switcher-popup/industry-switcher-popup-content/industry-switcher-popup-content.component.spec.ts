import { ComponentFixture, TestBed } from "@angular/core/testing";
import { IndustrySwitcherPopupContentComponent } from "./industry-switcher-popup-content.component";
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { IndustryType } from "@hcworkspace/sxmobile/projects/model";

describe('IndustrySwitcherPopupContentComponent', () => {
    let component: IndustrySwitcherPopupContentComponent;
    let fixture: ComponentFixture<IndustrySwitcherPopupContentComponent>;
  
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        declarations: [IndustrySwitcherPopupContentComponent],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
  
      fixture = TestBed.createComponent(IndustrySwitcherPopupContentComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  
    it('should have a list of industry types excluding IndustryType.M', () => {
      expect(component.industryTypes).not.toContain(IndustryType.M);
    });
  
    [IndustryType.E, IndustryType.P].forEach(industryType => {
      it(`should update selectedIndustry and emit industrySelected event with ${industryType}`, () => {
        const emitSpy = jest.spyOn(component.industrySelected, 'emit');
        component.selectIndustry(industryType);
        expect(component.selectedIndustry).toBe(industryType);
        expect(emitSpy).toHaveBeenCalledWith(industryType);
      });
    });
  });