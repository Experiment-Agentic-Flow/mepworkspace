import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { BlendedrateComponent } from './blendedrate.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MockComponent } from 'ng-mocks';
import { SwitchRateComponent } from '../switch-rate/switch-rate.component';
import { CloseoutFacade, LaborPayloadModel, LaborRateType } from '@hcworkspace/persist';
import { of } from 'rxjs';


describe('BlendedrateComponent', () => {
  let component: BlendedrateComponent;
  let fixture: ComponentFixture<BlendedrateComponent>;
  let closeoutFacadeStub: CloseoutFacade;
 
  const dummyPayload: LaborPayloadModel = {

    id: 'a',
    estimateId: '',
    rateType: 0,
    crewItemList: [],
    indirectLaborCrewItemList: [],
    blended: {cost: 0, fringe: 0, burden: 0, total: 0},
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
    get labor$() {return of(dummyPayload) ;},
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BlendedrateComponent,
        MockComponent(SwitchRateComponent)
       ],
       providers: [
         {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
       ],
       imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BlendedrateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on save', () => {
    spyOn(component.saveLabor, 'emit');
    component.switchLaborRate(null);
    fixture.detectChanges();
    expect(component.saveLabor.emit).toHaveBeenCalled();
  });

  it('should emit on data change', () => {
    const spy = spyOn(component.saveLabor, 'emit');
    component.onDataChange(null);
    expect(spy).toHaveBeenCalled();
  });

  it('should set flag on activate', () => {
    component.laborModel.rateType = LaborRateType.Crew;
    component.activate();
    expect(component.popupVisible).toBe(true);
  });

  it('should clear flag on cancel', () => {
    component.popupVisible = true;
    component.cancelRateSwitch(null);
    expect(component.popupVisible).toBe(false);

  });

  it('should update and emit with dataSourceUpdating', () => {
    spyOn(component.saveLabor, 'emit');

    component.dataSourceUpdating('', {'burden': 12 });

    expect(component.saveLabor.emit).toHaveBeenCalled();
    expect(component.laborModel.blended.burden).toEqual(12);
  });
});