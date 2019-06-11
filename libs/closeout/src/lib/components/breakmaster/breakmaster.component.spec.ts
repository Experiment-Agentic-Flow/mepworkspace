import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { BreakmasterComponent } from './breakmaster.component';
import { BreakpanelComponent } from '../breakpanel/breakpanel.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { BreakglobalComponent } from '../breakglobal/breakglobal.component';
import { BreakremoveComponent } from '../breakremove/breakremove.component';
import { BreakswitchComponent } from '../breakswitch/breakswitch.component';
import { BreaksystemComponent } from '../breaksystem/breaksystem.component';
import { BreakdrawingComponent } from '../breakdrawing/breakdrawing.component';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';
describe('BreakmasterComponent', () => {
  let component: BreakmasterComponent;
  let fixture: ComponentFixture<BreakmasterComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    breakdown$: of(),
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ BreakmasterComponent,  
                    MockComponent(BreakpanelComponent),
                    MockComponent(BreaksystemComponent),
                    MockComponent(BreakdrawingComponent),
                    MockComponent(BreakglobalComponent),
                    MockComponent(BreakremoveComponent),
                    MockComponent(BreakswitchComponent)],
                    providers: [
                      {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
                    ],
    })
    .compileComponents();
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(BreakmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
