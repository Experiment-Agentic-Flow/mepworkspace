import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AssembliesIndustryToolbarComponent } from './assemblies-industry-toolbar.component';

describe('AssembliesIndustryToolbarComponent', () => {
  let component: AssembliesIndustryToolbarComponent;
  let fixture: ComponentFixture<AssembliesIndustryToolbarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssembliesIndustryToolbarComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssembliesIndustryToolbarComponent);
    component = fixture.componentInstance;
    component.industries = []
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should select Electrical industry if more industries are present ', () => {
      initComponent();
      const onToolbarItemClickSpy = spyOn(component, 'onToolbarItemClick');
      component.industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];

      component.ngOnInit();

      expect(onToolbarItemClickSpy).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical);
    });

    it('should not call onToolbarItemClick if no Electrical industry is present', () => {
      initComponent();
      const onToolbarItemClickSpy = spyOn(component, 'onToolbarItemClick');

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
    it('should show electrical tab when industries include Electrical industry', () => {
      initComponent();
      fixture.componentInstance.industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];
      fixture.detectChanges();

      const assembliesIndustryTab = fixture.debugElement.query(By.css('#assembliesIndustry'));

      expect(assembliesIndustryTab).toBeDefined();
    });

    it('should not show electrical tab when industries do not include Electrical industry', () => {
      initComponent();
      fixture.componentInstance.industries = [DiscriminatorIndustry.Mechanical];
      fixture.detectChanges();

      const assembliesIndustryTab = fixture.debugElement.query(By.css('#assembliesIndustry'));

      expect(assembliesIndustryTab).toBeNull();
    });
  });

  describe('onToolbarItemClick', () => {
    [
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Electrical },
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Mechanical },
      { initialValue: DiscriminatorIndustry.Electrical, newValue: DiscriminatorIndustry.HVAC },
    ].forEach((testCase) => {
      it(`should set activeAssembliesIndustryTab to ${testCase.newValue}`, () => {
        initComponent();
        component.activeAssembliesIndustryTab = testCase.initialValue;

        component.onToolbarItemClick(testCase.newValue);

        expect(component.activeAssembliesIndustryTab).toEqual(testCase.newValue);
      });
    });
  });

  describe('getImageSource', () => {
    it('should return the corresponding image for an assemblies industry', () => {
      initComponent();

      const imageSource = component.getImageSource('Electrical');

      expect(imageSource).toEqual('/assets/shared/images/electrical.svg');
    });
  });
});
