/* tslint:disable:no-unused-variable */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { AssembliesIndustryToolbarComponent } from './assemblies-industry-toolbar.component';

describe('AssembliesIndustryToolbarComponent', () => {
  let component: AssembliesIndustryToolbarComponent;
  let fixture: ComponentFixture<AssembliesIndustryToolbarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AssembliesIndustryToolbarComponent],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssembliesIndustryToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('discriminatorIndustries', () => {
    it('should return a list with DiscriminatorIndustry items ', () => {
      initComponent();

      expect(component.discriminatorIndustries).toEqual(DiscriminatorIndustry);
    });
  });

  describe('Tab item visibility', () => {
    it('should show electrical tab when showElectricalAssemblies is true', () => {
      initComponent();
      fixture.componentInstance.showElectricalAssemblies = true;
      fixture.detectChanges();

      const assembliesElectricalTab = fixture.debugElement.query(By.css('#electricalAssemblies'));

      expect(assembliesElectricalTab).toBeDefined();
    });

    it('should not show electrical tab when showElectricalAssemblies is false', () => {
      initComponent();
      fixture.componentInstance.showElectricalAssemblies = false;
      fixture.detectChanges();

      const assembliesElectricalTab = fixture.debugElement.query(By.css('#electricalAssemblies'));

      expect(assembliesElectricalTab).toBeNull();
    });
  });

  describe('onToolbarItemClick', () => {
    [
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Electrical },
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Mechanical },
      { initialValue: DiscriminatorIndustry.Electrical, newValue: DiscriminatorIndustry.HVAC },
    ].forEach((testCase) => {
      it(`should set activeAssemblyTab to ${testCase.newValue}`, () => {
        initComponent();
        component.activeAssemblyTab = testCase.initialValue;

        component.onToolbarItemClick(testCase.newValue);

        expect(component.activeAssemblyTab).toEqual(testCase.newValue);
      });
    });
  });
});
