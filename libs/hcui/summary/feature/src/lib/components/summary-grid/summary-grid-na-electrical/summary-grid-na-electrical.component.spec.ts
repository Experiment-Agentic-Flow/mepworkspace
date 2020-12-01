import { async, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { MEPGridComponent } from "@hcworkspace/hcui/shared/ui";
import { MockComponent } from "ng-mocks";
import { SummaryGridNaElectricalComponent } from "./summary-grid-na-electrical.component";
import { SummaryGridNaElectricalConfig } from "./summary-grid-na-electrical.config";

describe('SummaryGridNaElectricalComponent', () => {
  beforeEach(async(() => {
    const gridConfig = {};

    TestBed.configureTestingModule({
      declarations: [ 
        SummaryGridNaElectricalComponent,
        MockComponent(MEPGridComponent)
      ],
      providers: [
        { provide: SummaryGridNaElectricalConfig, useFactory: () => gridConfig }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridNaElectricalComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should provide NA Electrical grid configuration to the grid', () => {
    const configService = TestBed.inject(SummaryGridNaElectricalConfig);
    configService.options = <any>{ currencySymbol: "$e" };

    const fixture = TestBed.createComponent(SummaryGridNaElectricalComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions).toEqual(<any>{ currencySymbol: "$e" })
  });
});
