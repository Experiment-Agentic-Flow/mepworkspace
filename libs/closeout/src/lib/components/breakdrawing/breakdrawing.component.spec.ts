import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreakdrawingComponent } from './breakdrawing.component';
import { of } from 'rxjs';
import { Breakdown, BreakdownPayloadModel } from '@hcworkspace/data-models/estimate-models';
import { CloseoutFacade } from '@hcworkspace/persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('BreakdrawingComponent', () => {
  let component: BreakdrawingComponent;
  let fixture: ComponentFixture<BreakdrawingComponent>;

  beforeEach(async(() => {

      const closeoutFacade = <any>{
        get breakdown$() {
          return of();
        }
      };



    TestBed.configureTestingModule({
      declarations: [ BreakdrawingComponent ],
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakdrawingComponent);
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
      systemBreakdowns: [],
      drawingBreakdowns: [
        dummyBreakdown
      ],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0
    }
    component.updatedBreakdownPayload = dummyPayload;
    spyOn(component.drawingBreakdownsChanged, 'emit');
    component.dataSourceUpdating("7", {factor: 1.8});
    expect(component.updatedBreakdownPayload.drawingBreakdowns[0].factor).toEqual(1.8);
    expect(component.drawingBreakdownsChanged.emit).toHaveBeenCalledWith(component.updatedBreakdownPayload.drawingBreakdowns);
  });

  it('should call onEditorPreparing to focus', () => {
    var fakePrepare = {
      dataField: "factor",
      parentType : "dataRow",
      editorOptions: { onFocusIn : null }
    };

    expect(fakePrepare.editorOptions.onFocusIn).toBeFalsy();

    component.onEditorPreparing(fakePrepare);

    // Should be truthy instead of null
    expect(fakePrepare.editorOptions.onFocusIn).toBeTruthy();
   });
});
