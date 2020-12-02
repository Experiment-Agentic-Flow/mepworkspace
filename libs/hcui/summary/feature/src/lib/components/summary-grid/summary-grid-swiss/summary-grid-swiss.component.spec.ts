import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { MockComponent } from 'ng-mocks';
import { SummaryGridSwissComponent } from './summary-grid-swiss.component';
import { SummaryGridSwissConfig } from './summary-grid-swiss.config';

describe('SummaryGridSwissComponent', () => {
  beforeEach(async(() => {
    const gridConfig = {};

    TestBed.configureTestingModule({
      declarations: [ 
        SummaryGridSwissComponent,
        MockComponent(MEPGridComponent)
      ],
      providers: [
        { provide: SummaryGridSwissConfig, useFactory: () => gridConfig }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridSwissComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should provide Swiss grid configuration to the grid', () => {
    const configService = TestBed.inject(SummaryGridSwissConfig);
    configService.options = <any>{ currencySymbol: "CHF" };

    const fixture = TestBed.createComponent(SummaryGridSwissComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions).toEqual(<any>{ currencySymbol: "CHF" })
  });
});
