import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IndirectlaborComponent } from './indirectlabor.component';
import { CloseoutFacade, LaborPayloadModel } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('IndirectlaborComponent', () => {
  let component: IndirectlaborComponent;
  let fixture: ComponentFixture<IndirectlaborComponent>;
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
    breakdownStarted: false

  }

  closeoutFacadeStub = <any> {
    labor$: of(dummyPayload),
    LaborLandingShow(x: boolean) {},
    DirectLaborTotalsShow(x: boolean) {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IndirectlaborComponent ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IndirectlaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
