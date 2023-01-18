import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxAccordionModule, DxScrollViewModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { RelationshipDetailsComponent } from './relationship-details.component';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

describe('ContractorsListGridComponent', () => {
  let component: RelationshipDetailsComponent;
  let fixture: ComponentFixture<RelationshipDetailsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [RelationshipDetailsComponent, MockComponent(ChipComponent)],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), DxScrollViewModule, DxAccordionModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(RelationshipDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslation', () => {
    const cases = [
      {
        status: ContractorStatusEnum.Approved,
        expectedTranslation: 'approved'
      },
      {
        status: ContractorStatusEnum.Pending,
        expectedTranslation: 'pending'
      },
      {
        status: ContractorStatusEnum.NeedPriceFile,
        expectedTranslation: 'needPriceFile'
      },
      {
        status: ContractorStatusEnum.Rejected,
        expectedTranslation: 'rejected'
      },
      {
        status: 'Unknown',
        expectedTranslation: 'unknown',
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for status : ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getTranslation').and.callThrough();
        const result = component.getTranslation(testData.status);
        expect(result).toEqual(testData.expectedTranslation);
      });
    });
  });

  describe('getAccordianHeaderTranslation', () => {
    const cases = [
      {
        index: 0,
        expectedTranslation: 'contractorDetails'
      },
      {
        index: 1,
        expectedTranslation: 'branchDetails'
      },
      {
        index: 2,
        expectedTranslation: 'pointofContact'
      },
      {
        index: 12,
        expectedTranslation: 'unknown',
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for index ${testData.index}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getAccordianHeaderTranslation').and.callThrough();
        const result = component.getAccordianHeaderTranslation(testData.index);

        expect(result).toEqual(testData.expectedTranslation);
      });
    });
  });

  describe('getImageUrl', () => {
    const cases = [
      {
        index: 0,
        expectedUrl: '/assets/images/user.svg'
      },
      {
        index: 1,
        expectedUrl: '/assets/images/location.svg'
      },
      {
        index: 2,
        expectedUrl: '/assets/images/contact.svg'
      }
    ];

    cases.forEach((testData) => {
      it(`should get the correct image url for index ${testData.index}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getImageUrl').and.callThrough();
        const result = component.getImageUrl(testData.index);

        expect(result).toEqual(testData.expectedUrl);
      });
    });
  });

  describe('getTextColor', () => {
   const cases = [
      {
        status: ContractorStatusEnum.Approved,
        expectedTextColor: '#006638'
      },
      {
        status: ContractorStatusEnum.Pending,
        expectedTextColor: '#e49325'
      },
      {
        status: ContractorStatusEnum.NeedPriceFile,
        expectedTextColor: '#252a2e'
      },
      {
        status: ContractorStatusEnum.Rejected,
        expectedTextColor: '#ab1f26'
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct text color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getTextColor').and.callThrough();
        const result = component.getTextColor(testData.status);

        expect(result).toEqual(testData.expectedTextColor);
      });
    });
  });

  describe('getColor', () => {
   const cases = [
          {
            status: ContractorStatusEnum.Approved,
            expectedColor: '#e0eccf'
          },
          {
            status: ContractorStatusEnum.Pending,
            expectedColor: '#fff5e4'
          },
          {
            status: ContractorStatusEnum.NeedPriceFile,
            expectedColor: '#cbcdd6'
          },
          {
            status: ContractorStatusEnum.Rejected,
            expectedColor: '#fbd4d7'
    
          },
        ];

    cases.forEach((testData) => {
      it(`should display the correct border color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getColor').and.callThrough();
        const result = component.getColor(testData.status);

        expect(result).toEqual(testData.expectedColor);
      });
    });
  });

  it('invalid status should display as Unknown', () => {
    const fixture = TestBed.createComponent(RelationshipDetailsComponent);
    const component = fixture.componentInstance;
    spyOn(component, 'getTranslation').and.callThrough();
    const result = component.getTranslation('None');

    expect(result).toEqual('unknown');
  });

  it('invalid index should return empty url', () => {
    const fixture = TestBed.createComponent(RelationshipDetailsComponent);
    const component = fixture.componentInstance;
    spyOn(component, 'getImageUrl').and.callThrough();
    const result = component.getImageUrl(null);

    expect(result).toEqual('');
  });
});
