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

  describe('getClass', () => {
   const cases = [
      {
        status: ContractorStatusEnum.Approved,
        expectedClass: 'relationship-details-approved'
      },
      {
        status: ContractorStatusEnum.Pending,
        expectedClass: 'relationship-details-pending'
      },
      {
        status: ContractorStatusEnum.NeedPriceFile,
        expectedClass: 'relationship-details-need-price-file'
      },
      {
        status: ContractorStatusEnum.Rejected,
        expectedClass: 'relationship-details-rejected'
      },
    ];

    cases.forEach((testData) => {
      it(`should get the correct class for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getClass').and.callThrough();
        const result = component.getClass(testData.status);

        expect(result).toEqual(testData.expectedClass);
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
