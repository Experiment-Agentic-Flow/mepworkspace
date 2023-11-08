import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatchStatus } from '@hcworkspace/sxui/job-analysis/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { MatchStatusCellTemplateComponent } from './match-status-cell-template.component';

describe('MatchStatusCellTemplateComponent', () => {
  let component: MatchStatusCellTemplateComponent;
  let fixture: ComponentFixture<MatchStatusCellTemplateComponent>;

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [MatchStatusCellTemplateComponent, DxTemplateStubDirective],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        ],
      }).compileComponents();
      fixture = TestBed.createComponent(MatchStatusCellTemplateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  describe('getTranslation', () => {
    const cases = [
      {
        status: MatchStatus.MainPrice,
        expectedTranslationKey: 'MainPrice',
      },
      {
        status: MatchStatus.NoDistPrice,
        expectedTranslationKey: 'NoDistPrice',
      },
      {
        status: MatchStatus.AltOnlyPrice,
        expectedTranslationKey: 'AltOnlyPrice',
      },
      {
        status: MatchStatus.NoMatch,
        expectedTranslationKey: 'NoMatch',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for status ${testData.status}`, () => {
        const result = component.getTranslation(testData.status);

        expect(result).toEqual(testData.expectedTranslationKey);
      });
    });
  });

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: MatchStatus.MainPrice,
        expectedBackgroundColor: '#006638',
      },
      {
        status: MatchStatus.AltOnlyPrice,
        expectedBackgroundColor: '#FBAD26',
      },
      {
        status: MatchStatus.NoDistPrice,
        expectedBackgroundColor: '#DA212C',
      },
      {
        status: MatchStatus.NoMatch,
        expectedBackgroundColor: '#DA212C',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct background color for status ${testData.status}`, () => {
        const result = component.getBackgroundColor(testData.status);

        expect(result).toEqual(testData.expectedBackgroundColor);
      });
    });
  });

  describe('getTextColor', () => {
    const cases = [
      {
        status: MatchStatus.MainPrice,
        expectedColor: '#FFFFFF',
      },
      {
        status: MatchStatus.AltOnlyPrice,
        expectedColor: '#252A2E',
      },
      {
        status: MatchStatus.NoDistPrice,
        expectedColor: '#FFFFFF',
      },
      {
        status: MatchStatus.NoMatch,
        expectedColor: '#FFFFFF',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct color for status ${testData.status}`, () => {
        const result = component.getTextColor(testData.status);

        expect(result).toEqual(testData.expectedColor);
      });
    });
  });
});
