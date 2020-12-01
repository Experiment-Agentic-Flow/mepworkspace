import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { MockComponent } from 'ng-mocks';
import { SummaryGridUkComponent } from './summary-grid-uk.component';
import { SummaryGridUkConfig } from './summary-grid-uk.config';

describe('SummaryGridUkComponent', () => {
  beforeEach(async(() => {
    const configService = {};

    TestBed.configureTestingModule({
      declarations: [ 
        SummaryGridUkComponent,
        MockComponent(MEPGridComponent)
      ],
      providers: [
        { provide: SummaryGridUkConfig, useFactory: () => configService }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridUkComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should provide UK grid configuration to the grid', () => {
    const configService = TestBed.inject(SummaryGridUkConfig);
    configService.options = <any>{ currencySymbol: "£" };

    const fixture = TestBed.createComponent(SummaryGridUkComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions).toEqual(<any>{ currencySymbol: "£" })
  });
});
