import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { CableComplianceRuleUi } from './cable-compliance-rule.ui';
import {
  CableEntity,
  CableFacade,
  ComplianceRule,
  ComplianceRuleOptions,
  ConcealedInCeilingsOrFloorsComplianceRuleOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { StoreModule } from '@ngrx/store';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';

describe('CableComplianceRuleUi', () => {
  let component: CableComplianceRuleUi;
  let fixture: ComponentFixture<CableComplianceRuleUi>;

  let complianceRule: ComplianceRule = {
    concealedInCeilingsOrFloorsComplianceRule: { compliesTo5226201Or5226204: true },
    concealedInWallsOrPartitionsComplianceRule: {
      compliesTo5226202Or5226203: true,
      compliesTo5226204: true,
    },
  };

  let complianceRulesOptions: ComplianceRuleOptions = {
    concealedInCeilingsOrFloorsComplianceRule: {
      compliesTo5226201Or5226204: { available: false, notAvailableReason: '' },
    },
    concealedInWallsOrPartitionsComplianceRule: {
      compliesTo5226202Or5226203: { available: false, notAvailableReason: '' },
      compliesTo5226204: { available: false, notAvailableReason: '' },
    },
  };

  let cableFacade: Partial<CableFacade> = {
    complianceRules$: of(complianceRule),
    fetchedComplianceRulesOptions$: of(complianceRulesOptions),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableComplianceRuleUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: [languageEnglish],
            defaultLang: languageEnglish,
          },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        //   , provideMockStore<CableEntity>({
        //   initialState: {
        //     currentState: {
        //       complianceRules: complianceRule,
        //     },
        //     options: {
        //       complianceRules: complianceRulesOptions
        //     }
        //   }
        // }),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableComplianceRuleUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
