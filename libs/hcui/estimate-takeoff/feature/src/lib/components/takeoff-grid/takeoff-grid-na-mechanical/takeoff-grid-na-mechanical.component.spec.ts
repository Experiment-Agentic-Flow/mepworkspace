import { async, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { MEPGridComponent } from "@hcworkspace/hcui/shared/ui";
import { MockComponent } from "ng-mocks";
import { TakeoffGridNaMechanicalComponent } from "./takeoff-grid-na-mechanical.component";
import { TakeoffGridNaMechanicalConfig } from "./takeoff-grid-na-mechanical.config";

describe('SummaryGridNaMechanicalComponent', () => {
  beforeEach(async(() => {
    const gridConfig = {};

    TestBed.configureTestingModule({
      declarations: [ 
        TakeoffGridNaMechanicalComponent,
        MockComponent(MEPGridComponent)
      ],
      providers: [
        { provide: TakeoffGridNaMechanicalConfig, useFactory: () => gridConfig }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffGridNaMechanicalComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should provide NA Mechanical grid configuration to the grid', () => {
    const configService = TestBed.inject(TakeoffGridNaMechanicalConfig);
    configService.options = <any>{ currencySymbol: "$m" };

    const fixture = TestBed.createComponent(TakeoffGridNaMechanicalComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions).toEqual(<any>{ currencySymbol: "$m" })
  });
});
