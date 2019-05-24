import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CrewrateComponent } from './crewrate.component';
import { MockComponent } from 'ng-mocks';
import { SwitchRateComponent } from '../switch-rate/switch-rate.component';
import { of } from 'rxjs';
import { CloseoutFacade, LaborPayloadModel, CloseoutService } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('CrewrateComponent', () => {
  let component: CrewrateComponent;
  let fixture: ComponentFixture<CrewrateComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  const dummyPayload: LaborPayloadModel = {

    id: 'a',
    estimateId: '',
    rateType: 0,
    crewItemList: [],
    indirectLaborCrewItemList: [],
    blended: {cost: 0, fringe: 0, burden: 0},
    crewCostPerHour: 0,
    directLaborTotalHours: 0,
    directLaborCostTotal: 0,
    indirectLaborCostTotal: 0,
    indirectLaborHoursTotal: 0,

    totalHours: 0,
    laborCostTotal: 0,
    directStarted: false,
    indirectStarted: false,
    breakdownStarted: false,
    factoredHours: 0,
    totalCost: 0

  }

  closeoutFacadeStub = <any> {
    labor$: of(dummyPayload),
    LaborLandingShow(x: boolean) {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CrewrateComponent,
        MockComponent(SwitchRateComponent)
       ], 
       providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
      imports: [DevextremeTestDoublesModule],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CrewrateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
