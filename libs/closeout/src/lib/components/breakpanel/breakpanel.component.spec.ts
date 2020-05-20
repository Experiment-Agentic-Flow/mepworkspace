import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreakpanelComponent } from './breakpanel.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';


fdescribe('BreakpanelComponent', () => {
  let component: BreakpanelComponent;
  let fixture: ComponentFixture<BreakpanelComponent>;

  const translocoServiceStub: TranslocoService = <any>{
  
    translateObject(section: string) {
      return  {drawing: "Drawing",  select: "Select", system: "System" }
    },
    config: {
      availableLangs: ['en-GB', 'en-US', 'de', 'fr'],
      defaultLang: 'en-US',
      reRenderOnLangChange: true
    },
    getActiveLang() {},
    langChanges$: of()
  }
  const closeoutFacade = <any>{
    breakdown$: of(
      {
        selectedBreakdown : 0 // Defaults to System
      }
    ),
    get onshowDefineBreakdownDDL() {
      return of();
    },
    BreakdownDefineDDLShow: function() {}
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakpanelComponent ],
        imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
          { provide: CloseoutFacade, useFactory: () => closeoutFacade },
          { provide: TranslocoService, useFactory: () => translocoServiceStub }
        ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
  
    
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set the breakdowntype to an array of system and drawing', () => {
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      expect(component.breakdownType).toEqual([{value: "System", text: "System"},  {value: "Drawing", text: "Drawing"}]);
    });

  });

  describe('getBreakdownTypes', () => {
    it('should return an array of localized Breakdown types', () => {
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;

      component.translator =  {drawing: "drawtestVal1", system: "Systemval3" }
      const returnedLocalizedTypes = component.getBreakdownTypes();

      expect(returnedLocalizedTypes).toEqual([{value: "System", text: "Systemval3"},  {value: "Drawing", text: "drawtestVal1"}]);
    });

  });

  it('should update component and emit with onValueChanged', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    component.breakdownTypeSelected = "-1";
    component.selectedBreakdownVal = "-1";
    spyOn(component.showBreakdownType, 'emit');
    component.onValueChanged({value : "32"});
    expect(component.breakdownTypeSelected).toEqual("32");
    expect(component.selectedBreakdownVal).toEqual("32");
    expect(component.showBreakdownType.emit).toHaveBeenCalledWith("32");
  });

  it('should emit on removeBreakdown call', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    spyOn(component.hideBreakdownType, 'emit');
    component.removeBreakdown();
    expect(component.hideBreakdownType.emit).toHaveBeenCalled();
  });

  it('should call closeoutFacade with addBreakdownClicked call', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    spyOn(closeoutFacade, 'BreakdownDefineDDLShow');
    component.addBreakdownClicked();
    expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
  });
});
