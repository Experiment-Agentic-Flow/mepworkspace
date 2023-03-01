import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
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

  describe('ngOnInit', () => {
    it('should call onToolbarItemClick if showElectricalAssemblies is true ', () => {
      initComponent();
      const onToolbarItemClickSpy = spyOn(component, 'onToolbarItemClick');
      component.showElectricalAssemblies = true;

      component.ngOnInit();

      expect(onToolbarItemClickSpy).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical);
    });

    it('should not call onToolbarItemClick if showElectricalAssemblies is false ', () => {
      initComponent();
      const onToolbarItemClickSpy = spyOn(component, 'onToolbarItemClick');
      component.showElectricalAssemblies = false;

      component.ngOnInit();

      expect(onToolbarItemClickSpy).not.toHaveBeenCalled();
    });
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
