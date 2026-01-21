import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatchStatusCellTemplateComponent } from './match-status-cell-template.component';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('MatchStatusCellTemplateComponent', () => {
  let component: MatchStatusCellTemplateComponent;
  let fixture: ComponentFixture<MatchStatusCellTemplateComponent>;
  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [MatchStatusCellTemplateComponent, DxTemplateStubDirective],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
      fixture = TestBed.createComponent(MatchStatusCellTemplateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: "Main Price",
        expectedBackgroundColor: '#006638',
      },
      {
        status: "Alt Only Price",
        expectedBackgroundColor: '#FBAD26',
      },
      {
        status: "No Dist Price",
        expectedBackgroundColor: '#DA212C',
      },
      {
        status: "No Match",
        expectedBackgroundColor: '#DA212C',
      },
      {
        status: "statusTest",
        expectedBackgroundColor: ''
      }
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
        status: "Main Price",
        expectedColor: '#FFFFFF',
      },
      {
        status: "Alt Only Price",
        expectedColor: '#252A2E',
      },
      {
        status: "No Dist Price",
        expectedColor: '#FFFFFF',
      },
      {
        status: "No Match",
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
