import { async, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { MEPGridComponent } from "@hcworkspace/hcui/shared/ui";
import { MockComponent } from "ng-mocks";
import { TakeoffGridNaElectricalComponent } from "./takeoff-grid-na-electrical.component";
import { TakeoffGridNaElectricalConfig } from "./takeoff-grid-na-electrical.config";

describe('SummaryGridNaElectricalComponent', () => {
  beforeEach(async(() => {
    const gridConfig = {};

    TestBed.configureTestingModule({
      declarations: [ 
        TakeoffGridNaElectricalComponent,
        MockComponent(MEPGridComponent)
      ],
      providers: [
        { provide: TakeoffGridNaElectricalConfig, useFactory: () => gridConfig }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffGridNaElectricalComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should provide NA Electrical grid configuration to the grid', () => {
    const configService = TestBed.inject(TakeoffGridNaElectricalConfig);
    configService.options = <any>{ currencySymbol: "$e" };

    const fixture = TestBed.createComponent(TakeoffGridNaElectricalComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions).toEqual(<any>{ currencySymbol: "$e" })
  });
});
