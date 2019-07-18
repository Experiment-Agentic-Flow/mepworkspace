import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IndirectlaborComponent } from './indirectlabor.component';
import { CloseoutFacade, LaborPayloadModel, IndirectLaborCrewItemModel } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

class  LaborMock implements LaborPayloadModel {
  id: string;      estimateId: string;
  rateType: import("../../../../../persist/src").LaborRateType;
  crewItemList: import("../../../../../persist/src").LaborCrewItemModel[];
  indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
  blended: import("../../../../../persist/src").LaborBlendedModel;
  crewCostPerHour: number;
  directLaborTotalHours: number;
  directLaborCostTotal: number;
  indirectLaborCostTotal: number;
  indirectLaborHoursTotal: number;
  totalHours: number;
  laborCostTotal: number;
  directStarted: boolean;
  indirectStarted: boolean;
  breakdownStarted: boolean;
  factoredHours: number;
  totalCost: number;
}

class IndirectLaborCrewItemListMock implements IndirectLaborCrewItemModel{
  id: string;       
  description: string;
  hours: number;
  cost: number;
  burden: number;
  fringe: number;
  hourlyCost: number;
  total: number;
  delete: boolean;
}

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
      providers: [IndirectlaborComponent,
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


 xit('should populate the datasource for indirect labor grid on init', () => {

    const closeoutFacade = TestBed.get(CloseoutFacade);
    const indirectLaborCrewItemListVar = [{ id: 'indirectLaborCrewItemList 1' }];
    const indirectLabor = { id: 'indirectLaborCrewItemListVar 1', indirectLaborCrewItemList: indirectLaborCrewItemListVar };
    const closeoutFacadeSpy = spyOnProperty(closeoutFacade, 'labor$').and.returnValue(of(indirectLabor));

    const subject: IndirectlaborComponent = TestBed.get(IndirectlaborComponent);

    subject.ngOnInit();
    expect(closeoutFacadeSpy).toHaveBeenCalled();
    expect(subject.updatedLaborPayload.id.startsWith('indirectLaborCrewItemListVar 1'));
  });

  it('should call deleteRow when deleteRow is clicked', () => {
    const subject: IndirectlaborComponent = TestBed.get(IndirectlaborComponent);
    const spy = spyOn(subject, 'dataSourceDeleting').and.callFake(() => { });
    const data = { row: { rowIndex: 1 } };
    subject.deleteRow(data);
    expect(subject.dataSourceDeleting).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(1);
  });



  it('should emit save of equipment payload when the description value is changed in the grid', () => {
   
    // class  LaborMock implements LaborPayloadModel {
    //   id: string;      estimateId: string;
    //   rateType: import("../../../../../persist/src").LaborRateType;
    //   crewItemList: import("../../../../../persist/src").LaborCrewItemModel[];
    //   indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
    //   blended: import("../../../../../persist/src").LaborBlendedModel;
    //   crewCostPerHour: number;
    //   directLaborTotalHours: number;
    //   directLaborCostTotal: number;
    //   indirectLaborCostTotal: number;
    //   indirectLaborHoursTotal: number;
    //   totalHours: number;
    //   laborCostTotal: number;
    //   directStarted: boolean;
    //   indirectStarted: boolean;
    //   breakdownStarted: boolean;
    //   factoredHours: number;
    //   totalCost: number;
    // }
    const foo = new LaborMock();
     
    //  class IndirectLaborCrewItemListMock implements IndirectLaborCrewItemModel{
    //    id: string;       
    //    description: string;
    //    hours: number;
    //    cost: number;
    //    burden: number;
    //    fringe: number;
    //    hourlyCost: number;
    //    total: number;
    //    delete: boolean;
 
      
    // }
    foo.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    
    component.updatedLaborPayload = foo;
    component.updatedLaborPayload.indirectLaborCrewItemList = foo.indirectLaborCrewItemList;

    const spy = spyOn(component.saveLabor, 'emit');

    component.updatedLaborPayload.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    component.updatedLaborPayload.indirectLaborCrewItemList.push({
       id: 'id',      
       description:'test',
       hours: 1,
       cost: 1,
       burden: 1,
       fringe: 1,
       hourlyCost: 1,
       total: 1,
       delete: false
    });
    const update = { description: 'test'};
    component.dataSourceUpdating('id', update);
    const key = 'id';

    const indirectLaborCrewItemListIndex = component.updatedLaborPayload.indirectLaborCrewItemList.findIndex(x => x.id === key);
    component.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborCrewItemListIndex].description = update.description;
    Object.keys(update)[0] = 'description';

    expect(spy).toHaveBeenCalledWith(component.updatedLaborPayload);

  })

  it('should emit save of equipment payload when the hours value is changed in the grid', () => {
   
    // class  LaborMock implements LaborPayloadModel {
    //   id: string;      estimateId: string;
    //   rateType: import("../../../../../persist/src").LaborRateType;
    //   crewItemList: import("../../../../../persist/src").LaborCrewItemModel[];
    //   indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
    //   blended: import("../../../../../persist/src").LaborBlendedModel;
    //   crewCostPerHour: number;
    //   directLaborTotalHours: number;
    //   directLaborCostTotal: number;
    //   indirectLaborCostTotal: number;
    //   indirectLaborHoursTotal: number;
    //   totalHours: number;
    //   laborCostTotal: number;
    //   directStarted: boolean;
    //   indirectStarted: boolean;
    //   breakdownStarted: boolean;
    //   factoredHours: number;
    //   totalCost: number;
    // }
    const foo = new LaborMock();
     
    //  class IndirectLaborCrewItemListMock implements IndirectLaborCrewItemModel{
    //    id: string;       
    //    description: string;
    //    hours: number;
    //    cost: number;
    //    burden: number;
    //    fringe: number;
    //    hourlyCost: number;
    //    total: number;
    //    delete: boolean;

    // }
    foo.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    
    component.updatedLaborPayload = foo;
    component.updatedLaborPayload.indirectLaborCrewItemList = foo.indirectLaborCrewItemList;

    const spy = spyOn(component.saveLabor, 'emit');

    component.updatedLaborPayload.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    component.updatedLaborPayload.indirectLaborCrewItemList.push({
       id: 'id',      
       description:'test',
       hours: 1,
       cost: 1,
       burden: 1,
       fringe: 1,
       hourlyCost: 1,
       total: 1,
       delete: false
    });
    const update = { hours: 1};
    component.dataSourceUpdating('id', update);
    const key = 'id';

    const indirectLaborCrewItemListIndex = component.updatedLaborPayload.indirectLaborCrewItemList.findIndex(x => x.id === key);
    component.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborCrewItemListIndex].hours = update.hours;
    Object.keys(update)[0] = 'hours';

    expect(spy).toHaveBeenCalledWith(component.updatedLaborPayload);

  })


  it('should emit save of equipment payload when the cost value is changed in the grid', () => {
    const foo = new LaborMock();
     
    foo.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    
    component.updatedLaborPayload = foo;
    component.updatedLaborPayload.indirectLaborCrewItemList = foo.indirectLaborCrewItemList;

    const spy = spyOn(component.saveLabor, 'emit');

    component.updatedLaborPayload.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    component.updatedLaborPayload.indirectLaborCrewItemList.push({
       id: 'id',      
       description:'test',
       hours: 1,
       cost: 1,
       burden: 1,
       fringe: 1,
       hourlyCost: 1,
       total: 1,
       delete: false
    });
    const update = { cost: 1};
    component.dataSourceUpdating('id', update);
    const key = 'id';

    const indirectLaborCrewItemListIndex = component.updatedLaborPayload.indirectLaborCrewItemList.findIndex(x => x.id === key);
    component.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborCrewItemListIndex].cost = update.cost;
    Object.keys(update)[0] = 'cost';

    expect(spy).toHaveBeenCalledWith(component.updatedLaborPayload);

  })

  it('should emit save of equipment payload when the burden value is changed in the grid', () => {
   
    // class  LaborMock implements LaborPayloadModel {
    //   id: string;      estimateId: string;
    //   rateType: import("../../../../../persist/src").LaborRateType;
    //   crewItemList: import("../../../../../persist/src").LaborCrewItemModel[];
    //   indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
    //   blended: import("../../../../../persist/src").LaborBlendedModel;
    //   crewCostPerHour: number;
    //   directLaborTotalHours: number;
    //   directLaborCostTotal: number;
    //   indirectLaborCostTotal: number;
    //   indirectLaborHoursTotal: number;
    //   totalHours: number;
    //   laborCostTotal: number;
    //   directStarted: boolean;
    //   indirectStarted: boolean;
    //   breakdownStarted: boolean;  
    //   factoredHours: number;
    //   totalCost: number;
    // }
    const foo = new LaborMock();
     
    //  class IndirectLaborCrewItemListMock implements IndirectLaborCrewItemModel{
    //    id: string;       
    //    description: string;
    //    hours: number;
    //    cost: number;
    //    burden: number;
    //    fringe: number;
    //    hourlyCost: number;
    //    total: number;
    //    delete: boolean;

    // }
    foo.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    
    component.updatedLaborPayload = foo;
    component.updatedLaborPayload.indirectLaborCrewItemList = foo.indirectLaborCrewItemList;

    const spy = spyOn(component.saveLabor, 'emit');

    component.updatedLaborPayload.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    component.updatedLaborPayload.indirectLaborCrewItemList.push({
       id: 'id',      
       description:'test',
       hours: 1,
       cost: 1,
       burden: 1,
       fringe: 1,
       hourlyCost: 1,
       total: 1,
       delete: false
    });
    const update = { burden: 1};
    component.dataSourceUpdating('id', update);
    const key = 'id';

    const indirectLaborCrewItemListIndex = component.updatedLaborPayload.indirectLaborCrewItemList.findIndex(x => x.id === key);
    component.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborCrewItemListIndex].burden = update.burden;
    Object.keys(update)[0] = 'burden';

    expect(spy).toHaveBeenCalledWith(component.updatedLaborPayload);

  })


  it('should emit save of equipment payload when the fringe value is changed in the grid', () => {
   
    // class  LaborMock implements LaborPayloadModel {
    //   id: string;      estimateId: string;
    //   rateType: import("../../../../../persist/src").LaborRateType;
    //   crewItemList: import("../../../../../persist/src").LaborCrewItemModel[];
    //   indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
    //   blended: import("../../../../../persist/src").LaborBlendedModel;
    //   crewCostPerHour: number;
    //   directLaborTotalHours: number;
    //   directLaborCostTotal: number;
    //   indirectLaborCostTotal: number;
    //   indirectLaborHoursTotal: number;
    //   totalHours: number;
    //   laborCostTotal: number;
    //   directStarted: boolean;
    //   indirectStarted: boolean;
    //   breakdownStarted: boolean;
    //   factoredHours: number;
    //   totalCost: number;
    // }
    const foo = new LaborMock();
     
    //  class IndirectLaborCrewItemListMock implements IndirectLaborCrewItemModel{
    //    id: string;       
    //    description: string;
    //    hours: number;
    //    cost: number;
    //    burden: number;
    //    fringe: number;
    //    hourlyCost: number;
    //    total: number;
    //    delete: boolean;

    // }
    foo.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    
    component.updatedLaborPayload = foo;
    component.updatedLaborPayload.indirectLaborCrewItemList = foo.indirectLaborCrewItemList;

    const spy = spyOn(component.saveLabor, 'emit');

    component.updatedLaborPayload.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    component.updatedLaborPayload.indirectLaborCrewItemList.push({
       id: 'id',      
       description:'test',
       hours: 1,
       cost: 1,
       burden: 1,
       fringe: 1,
       hourlyCost: 1,
       total: 1,
       delete: false
    });
    const update = { fringe: 1};
    component.dataSourceUpdating('id', update);
    const key = 'id';

    const indirectLaborCrewItemListIndex = component.updatedLaborPayload.indirectLaborCrewItemList.findIndex(x => x.id === key);
    component.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborCrewItemListIndex].fringe = update.fringe;
    Object.keys(update)[0] = 'fringe';

    expect(spy).toHaveBeenCalledWith(component.updatedLaborPayload);

  })

  it('should update component and emit on addLabor call', () => {
    const foo = new LaborMock();
    
    foo.indirectLaborCrewItemList = new Array<IndirectLaborCrewItemListMock>();
    
    component.updatedLaborPayload = foo;
    //component.updatedLaborPayload.indirectLaborCrewItemList = foo.indirectLaborCrewItemList;
    spyOn(component.saveLabor, 'emit');
    
    component.addLabor();
    expect(component.updatedLaborPayload.indirectLaborCrewItemList.length).toEqual(1);
    expect(component.saveLabor.emit).toHaveBeenCalled();
  });

  it('should change cell background color with onCellPrepared call', () => {
    var fakeEl = {
      rowType: 'data',
      column: { dataField: 'hourlyCost' },
      cellElement: { bgColor: '#000000' }
    };

    component.onCellPrepared(fakeEl);
    expect(fakeEl.cellElement.bgColor).toEqual('#f7f8fa');
  });

  it('should add function to editorOptions.onFocusIn with onEditorPreparing call', () => {
    var fakeEl = {
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null }
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions).toBeTruthy();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fakeEvent = {
      event: {
        keyCode : 14, // Random number not 46 (46 is delete)
        preventDefault: function() {}
      }
    };
    spyOn(fakeEvent.event, 'preventDefault');
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });
});
