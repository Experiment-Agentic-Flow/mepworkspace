import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreakpanelComponent } from './breakpanel.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
describe('BreakpanelComponent', () => {
  let component: BreakpanelComponent;
  let fixture: ComponentFixture<BreakpanelComponent>;
  const closeoutFacade = <any>{
    breakdown$: of(),
    get onshowDefineBreakdownDDL() {
      return of();
    } 
    
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakpanelComponent ],
        imports: [DevextremeTestDoublesModule],
        providers: [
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
});
