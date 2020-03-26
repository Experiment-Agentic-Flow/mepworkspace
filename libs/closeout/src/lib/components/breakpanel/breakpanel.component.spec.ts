import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreakpanelComponent } from './breakpanel.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';



describe('BreakpanelComponent', () => {
  let component: BreakpanelComponent;
  let fixture: ComponentFixture<BreakpanelComponent>;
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
          { provide: CloseoutFacade, useFactory: () => closeoutFacade }
        ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakpanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update component and emit with onValueChanged', () => {
    component.breakdownTypeSelected = "-1";
    component.selectedBreakdownVal = "-1";
    spyOn(component.showBreakdownType, 'emit');
    component.onValueChanged({value : "32"});
    expect(component.breakdownTypeSelected).toEqual("32");
    expect(component.selectedBreakdownVal).toEqual("32");
    expect(component.showBreakdownType.emit).toHaveBeenCalledWith("32");
  });

  it('should emit on removeBreakdown call', () => {
    spyOn(component.hideBreakdownType, 'emit');
    component.removeBreakdown();
    expect(component.hideBreakdownType.emit).toHaveBeenCalled();
  });

  it('should call closeoutFacade with addBreakdownClicked call', () => {
    spyOn(closeoutFacade, 'BreakdownDefineDDLShow');
    component.addBreakdownClicked();
    expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
  });
});
