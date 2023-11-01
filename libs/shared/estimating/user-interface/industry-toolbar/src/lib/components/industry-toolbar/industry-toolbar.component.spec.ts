import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { IndustryToolbarComponent } from './industry-toolbar.component';

describe('IndustryToolbarComponent', () => {
  let component: IndustryToolbarComponent;
  let fixture: ComponentFixture<IndustryToolbarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [IndustryToolbarComponent],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(IndustryToolbarComponent);
    component = fixture.componentInstance;
    component.industries = [];
    component.selectedIndustry = undefined;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set activeIndustryTab to the selected industry if selectedIndustry had been previously set', () => {
      initComponent();
      component.industries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ];
      component.selectedIndustry = DiscriminatorIndustry.Mechanical

      component.ngOnInit();

      expect(component.activeIndustryTab).toEqual(DiscriminatorIndustry.Mechanical);
    });

    it('should set activeIndustryTab to the first preferred industry if no selectedIndustry had been previously set', () => {
      initComponent();
      component.industries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ];

      component.ngOnInit();

      expect(component.activeIndustryTab).toEqual(DiscriminatorIndustry.Electrical);
    });

    it('should call industryTabClicked with the new value of the activeIndustryTab if no selectedIndustry had been previously set', () => {
      initComponent();
      component.industries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ];

      spyOn(component.industryTabClicked, 'emit');
      component.ngOnInit();

      expect(component.industryTabClicked.emit).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical);
    });
  });

  describe('Toolbar industry items', () => {
    it('should set the first preferred industry as active toolbar item', () => {
      initComponent();
      const preferredIndustry = DiscriminatorIndustry.Electrical;
      fixture.componentInstance.industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];
      fixture.componentInstance.activeIndustryTab = preferredIndustry;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('ElectricalBtn');
    });
  });

  describe('discriminatorIndustries', () => {
    it('should return a list with DiscriminatorIndustry items ', () => {
      initComponent();

      expect(component.discriminatorIndustries).toEqual(DiscriminatorIndustry);
    });
  });

  describe('onToolbarItemClick', () => {
    it('should not do anything if the user clicks on the same industry tab that was previously selected ', () => {
      initComponent();
      const selectedIndustry = DiscriminatorIndustry.Electrical;
      component.activeIndustryTab = selectedIndustry;

      spyOn(component.industryTabClicked, 'emit');

      component.onToolbarItemClick(selectedIndustry);

      expect(component.activeIndustryTab).toEqual(selectedIndustry);
      expect(component.industryTabClicked.emit).not.toHaveBeenCalled();
    });

    [
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Electrical },
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Mechanical },
      { initialValue: DiscriminatorIndustry.Electrical, newValue: DiscriminatorIndustry.HVAC },
    ].forEach((testCase) => {
      it(`should set activeIndustryTab to ${testCase.newValue}`, () => {
        initComponent();
        component.activeIndustryTab = testCase.initialValue;
        component.selectedIndustry = testCase.newValue;

        spyOn(component.industryTabClicked, 'emit');

        component.onToolbarItemClick(testCase.newValue);

        expect(component.activeIndustryTab).toEqual(testCase.newValue);
        expect(component.industryTabClicked.emit).toHaveBeenCalledWith(testCase.newValue);
      });
    });
  });

  describe('getImageSource', () => {
    it('should return the corresponding image name for an industry', () => {
      initComponent();
      const industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];

      industries.forEach((industry) => {
        const imageSource = component.getImageSource(industry);

        expect(imageSource).toEqual(`/assets/shared/images/${industry.toLowerCase()}.svg`);
      });
    });
  });
});
