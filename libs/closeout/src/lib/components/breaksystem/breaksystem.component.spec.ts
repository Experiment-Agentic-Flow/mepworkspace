import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreaksystemComponent } from './breaksystem.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { BreakdownPayloadModel, Breakdown } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('BreaksystemComponent', () => {
  let component: BreaksystemComponent;
  let fixture: ComponentFixture<BreaksystemComponent>;
  let dummyBreakdown: Breakdown;
  let dummyPayload: BreakdownPayloadModel;

  beforeEach(async(() => {
    dummyBreakdown = {
      id: "7",
      name: "dummyBreak",
      initialHours: 0,
      factor: 0,
      adjHours: 0,
      globalAdjHours: 0,
      globalAdjHoursDisplay: '',
      totalHours: 0,
      adjHoursDisplay: '+1.000'
    }

    dummyPayload = {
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

    const closeoutFacade = <any>{
      get breakdown$() {
        return of(dummyPayload);
      }
    };

    TestBed.configureTestingModule({
      declarations: [ BreaksystemComponent ],
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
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

  describe('ngOnInit()', ()=>{
    it('closeoutFacade.breakdown$.subscribe should set a value on updatedBreakdownPayload', ()=>{
      // Values already set during component onInit
      expect(component.updatedBreakdownPayload.id).toEqual(dummyPayload.id);
      expect(component.updatedBreakdownPayload.estimateId).toEqual(dummyPayload.estimateId);
    });
  });

  it('should update factor and emit with dataSourceUpdating', () => {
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

  it('should not add function to element with onEditorPreparing call if dataField is invalid', () => {
    const fakeEl = {
      dataField: 'invalid',
      parentType: 'dataRow',
      editorOptions: {onFocusIn: null}
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeFalsy();
  });

  it('should not add function to element with onEditorPreparing call if parentType is invalid', () => {
    const fakeEl = {
      dataField: 'factor',
      parentType: 'invalid',
      editorOptions: {onFocusIn: null}
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeFalsy();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.en);
    })

    it('should use the object for French if French', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("fr-FR");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.fr);
    })

    it('should use the object for German if Swiss German', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("de-CH");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.de);
    })

    it('should set currentColumnWidths.globalAdjHours to 1 if language is English', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("en");
      component.systemBreakColumnWidths.en.globalAdjHours = 1;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.en);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(1);
    })

    it('should set currentColumnWidths.globalAdjHours to 2 if language is French', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("fr");
      component.systemBreakColumnWidths.fr.globalAdjHours = 2;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.fr);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(2);
    })

    it('should set systemAdjHours to +1.000 if adjHoursDisplay is +1.000', () => {

      const closeoutFacade = TestBed.get(CloseoutFacade);
      const spy = spyOnProperty(closeoutFacade, 'breakdown$').and.returnValue(of({
        id: "-1",
        estimateId: "-1",
        selectedBreakdown: null,
        globalFactors: [],
        systemBreakdowns: [dummyBreakdown],
        drawingBreakdowns: [],
        unfactoredLaborHours: 0,
        totalLaborFactor: 0,
        totalLaborHours: 0
      }));

      fixture = TestBed.createComponent(BreaksystemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
      expect(component.systemAdjHours).toEqual("+1.000");
    })
  })
});
