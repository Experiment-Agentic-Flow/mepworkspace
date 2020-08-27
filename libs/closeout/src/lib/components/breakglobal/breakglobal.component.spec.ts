import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { BreakglobalComponent } from './breakglobal.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('BreakglobalComponent', () => {
  let component: BreakglobalComponent;
  let fixture: ComponentFixture<BreakglobalComponent>;

  beforeEach(async(() => {

    const closeoutFacade = <any>{
      get breakdown$() {
        return of({
          id: "-1",
          estimateId: "-1",
          selectedBreakdown: null,
          globalFactors: [{globalFactor : 1.0, globalAdjHoursDisplay: "-1.000"}],
          systemBreakdowns: [],
          drawingBreakdowns: [],
          unfactoredLaborHours: 0,
          totalLaborFactor: 0,
          totalLaborHours: 0
        });
      }
    };



    TestBed.configureTestingModule({
      declarations: [ BreakglobalComponent ],
      imports: [ DevextremeTestDoublesModule, TranslocoLocaleModule.init(), TranslocoTestingModule ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakglobalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call onEditorPreparing to focus', () => {
    var fakePrepare = {
      dataField: "globalFactor",
      parentType : "dataRow",
      editorOptions: { onFocusIn : null }
    };

    expect(fakePrepare.editorOptions.onFocusIn).toBeFalsy();

    component.onEditorPreparing(fakePrepare);

    // Should be truthy instead of null
    expect(fakePrepare.editorOptions.onFocusIn).toBeTruthy();
  });

   it('should update on dataSourceUpdating', () => {
    spyOn(component.globalFactorsChanged, 'emit');

    component.dataSourceUpdating("", { globalFactor: 1.4 });

    expect(component.updatedBreakdownPayload.globalFactors[0].globalFactor).toEqual(1.4);
    expect(component.globalFactorsChanged.emit).toHaveBeenCalled();
   });

   describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.en);
    })

    it('should use the object for French if French', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("fr-FR");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.fr);
    })

    it('should use the object for German if Swiss German', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("de-CH");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.de);
    })

    it('should set currentColumnWidths.initialHours to 1 if language is English', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("en");
      component.globalBreakColumnWidths.en.initialHours = 1;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.en);
      expect(component.currentColumnWidths.initialHours).toEqual(1);
    })

    it('should set currentColumnWidths.initialHours to 2 if language is French', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("fr");
      component.globalBreakColumnWidths.fr.initialHours = 2;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.fr);
      expect(component.currentColumnWidths.initialHours).toEqual(2);
    })

    it('should set globalAdjHours to -1.000 if globalAdjHoursDisplay is -1.000', () => {
      const closeoutFacade = TestBed.get(CloseoutFacade);

      const spy = spyOnProperty(closeoutFacade, 'breakdown$').and.returnValue(of({
        id: "-1",
        estimateId: "-1",
        selectedBreakdown: null,
        globalFactors: [{globalFactor : 1.0, globalAdjHoursDisplay: "-1.000"}],
        systemBreakdowns: [],
        drawingBreakdowns: [],
        unfactoredLaborHours: 0,
        totalLaborFactor: 0,
        totalLaborHours: 0
      }));

      fixture = TestBed.createComponent(BreakglobalComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
      expect(component.globalAdjHours).toEqual("-1.000");
    })

    it('should set globalAdjHours to +1.000 if globalAdjHoursDisplay is +1.000', () => {
      const closeoutFacade = TestBed.get(CloseoutFacade);

      const spy = spyOnProperty(closeoutFacade, 'breakdown$').and.returnValue(of({
        id: "-1",
        estimateId: "-1",
        selectedBreakdown: null,
        globalFactors: [{globalFactor : 1.0, globalAdjHoursDisplay: "+1.000"}],
        systemBreakdowns: [],
        drawingBreakdowns: [],
        unfactoredLaborHours: 0,
        totalLaborFactor: 0,
        totalLaborHours: 0
      }));

      fixture = TestBed.createComponent(BreakglobalComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
      expect(component.globalAdjHours).toEqual("+1.000");
    })
  })
});

