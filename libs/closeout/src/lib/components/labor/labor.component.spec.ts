import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LaborComponent } from './labor.component';
import { BlendedrateComponent } from '../blendedrate/blendedrate.component';
import { MockComponent } from 'ng-mocks';
import { CrewrateComponent } from '../crewrate/crewrate.component';
import { IndirectlaborComponent } from '../indirectlabor/indirectlabor.component';
import { CloseoutFacade, LaborPayloadModel } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { BreakmasterComponent } from '../breakmaster/breakmaster.component';

describe('LaborComponent', () => {
  let component: LaborComponent;
  let fixture: ComponentFixture<LaborComponent>;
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

  const dummyBoolean = true;

  closeoutFacadeStub = <any> {
    labor$: of(dummyPayload),
    LaborLandingShow(x: boolean) {},
    onShowLaborLanding: of(dummyBoolean),
    onShowDirectLaborTotals: of(dummyBoolean),
    DirectLaborTotalsShow(x : boolean) {}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ LaborComponent,
        MockComponent(BlendedrateComponent),
        MockComponent(CrewrateComponent),
        MockComponent(IndirectlaborComponent),
        MockComponent(BreakmasterComponent)
       ],
       providers: [ 
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
