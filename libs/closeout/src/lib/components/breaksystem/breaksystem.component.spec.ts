import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreaksystemComponent } from './breaksystem.component';
import { CloseoutFacade, BreakdownPayloadModel, Breakdown } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('BreaksystemComponent', () => {
  let component: BreaksystemComponent;
  let fixture: ComponentFixture<BreaksystemComponent>;
  const closeoutFacade = <any>{
    get breakdown$() {
      return of();
    }
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreaksystemComponent ],
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreaksystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should update factor and emit with dataSourceUpdating', () => {
    const dummyBreakdown: Breakdown = {
      id: "7",
      name: "dummyBreak",
      initialHours: 0,
      factor: 0,
      adjHours: 0,
      globalAdjHours: 0,
      globalAdjHoursDisplay: '',
      totalHours: 0,
      adjHoursDisplay: ''
    }

    const dummyPayload: BreakdownPayloadModel = {
      id: "1",
      estimateId: "3",
      selectedBreakdown: null,
      globalFactors: [],
      systemBreakdowns: [
        dummyBreakdown
      ],
      drawingBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0
    }
    component.updatedBreakdownPayload = dummyPayload;
    spyOn(component.systemBreakdownsChanged, 'emit');
    component.dataSourceUpdating("7", {factor: 1.8});
    expect(component.updatedBreakdownPayload.systemBreakdowns[0].factor).toEqual(1.8);
    expect(component.systemBreakdownsChanged.emit).toHaveBeenCalledWith(component.updatedBreakdownPayload.systemBreakdowns);
  });

  it('should add function to element with onEditorPreparing call', () => {
    const fakeEl = {
      dataField: 'factor',
      parentType: 'dataRow',
      editorOptions: {onFocusIn: null}
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeTruthy();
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
