import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { BreaksystemComponent } from './breaksystem.component';
import { CloseoutFacade, SignedDecimalPipe } from '@hcworkspace/hcui/closeout/data-access';
import { BreakdownPayloadModel, Breakdown } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';

describe('BreaksystemComponent', () => {
  let component: BreaksystemComponent;
  let fixture: ComponentFixture<BreaksystemComponent>;
  let dummyBreakdown: Breakdown;
  let dummyPayload: BreakdownPayloadModel;
  let closeoutFacade: CloseoutFacade;

  beforeEach(() => {
    dummyBreakdown = {
      id: '7',
      name: 'dummyBreak',
      initialHours: 0,
      factor: 0,
      adjHours: 0,
      globalAdjHours: 0,
      globalAdjHoursDisplay: '',
      totalHours: 0,
      adjHoursDisplay: '+1.000',
    };

    dummyPayload = {
      id: '1',
      estimateId: '3',
      selectedBreakdown: null,
      globalFactors: [],
      systemBreakdowns: [dummyBreakdown],
      drawingBreakdowns: [],
      wbsBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0,
    };

    closeoutFacade = MockService(CloseoutFacade);
    closeoutFacade.breakdown$ = of(dummyPayload);

    TestBed.configureTestingModule({
      declarations: [BreaksystemComponent, SignedDecimalPipe],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacade },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BreaksystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('closeoutFacade.breakdown$.subscribe should set a value on updatedBreakdownPayload', () => {
      // Values already set during component onInit
      expect(component.updatedBreakdownPayload.id).toEqual(dummyPayload.id);
      expect(component.updatedBreakdownPayload.estimateId).toEqual(dummyPayload.estimateId);
    });
  });

  it('should update factor and emit with dataSourceUpdating', () => {
    component.updatedBreakdownPayload = dummyPayload;
    jest.spyOn(component.systemBreakdownsChanged, 'emit');
    component.dataSourceUpdating('7', { factor: 1.8 });
    expect(component.updatedBreakdownPayload.systemBreakdowns[0].factor).toEqual(1.8);
    expect(component.systemBreakdownsChanged.emit).toHaveBeenCalledWith(
      component.updatedBreakdownPayload.systemBreakdowns
    );
  });

  it('should add function to element with onEditorPreparing call', () => {
    const fakeEl = {
      dataField: 'factor',
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null },
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeTruthy();
  });

  it('should not add function to element with onEditorPreparing call if dataField is invalid', () => {
    const fakeEl = {
      dataField: 'invalid',
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null },
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeFalsy();
  });

  it('should not add function to element with onEditorPreparing call if parentType is invalid', () => {
    const fakeEl = {
      dataField: 'factor',
      parentType: 'invalid',
      editorOptions: { onFocusIn: null },
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeFalsy();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.en);
    });

    it('should use the object for French if French', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr-FR');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.fr);
    });

    it('should use the object for German if Swiss German', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('de-CH');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.de);
    });

    it('should set currentColumnWidths.globalAdjHours to 1 if language is English', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('en');
      component.systemBreakColumnWidths.en.globalAdjHours = 1;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.en);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(1);
    });

    it('should set currentColumnWidths.globalAdjHours to 2 if language is French', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr');
      component.systemBreakColumnWidths.fr.globalAdjHours = 2;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.systemBreakColumnWidths.fr);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(2);
    });
  });
});
