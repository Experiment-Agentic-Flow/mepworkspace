import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import {
  DevextremeTestDoublesModule,
  DxiColumnTestDoubleComponent,
  DxiDataGridColumnTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { of } from 'rxjs';
import { BreakdownPayloadModel, CloseoutFacade, SignedDecimalPipe } from '@hcworkspace/hcui/closeout/data-access';
import { BreakglobalComponent } from './breakglobal.component';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';

describe('BreakglobalComponent', () => {
  let component: BreakglobalComponent;
  let fixture: ComponentFixture<BreakglobalComponent>;
  let closeoutFacade: CloseoutFacade;

  beforeEach(() => {
    closeoutFacade = MockService(CloseoutFacade);
    closeoutFacade.breakdown$ = of({
      id: '-1',
      estimateId: '-1',
      selectedBreakdown: null,
      globalFactors: [{ globalFactor: 1.0, globalAdjHoursDisplay: '-1.000' }],
      systemBreakdowns: [],
      drawingBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0,
    } as BreakdownPayloadModel);

    TestBed.configureTestingModule({
      declarations: [BreakglobalComponent, SignedDecimalPipe],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoLocaleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacade },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BreakglobalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call onEditorPreparing to focus', () => {
    const fakePrepare = {
      dataField: 'globalFactor',
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null },
    };

    expect(fakePrepare.editorOptions.onFocusIn).toBeFalsy();

    component.onEditorPreparing(fakePrepare);

    // Should be truthy instead of null
    expect(fakePrepare.editorOptions.onFocusIn).toBeTruthy();
  });

  it('should update on dataSourceUpdating', () => {
    jest.spyOn(component.globalFactorsChanged, 'emit');

    component.dataSourceUpdating('', { globalFactor: 1.4 });

    expect(component.updatedBreakdownPayload.globalFactors[0].globalFactor).toEqual(1.4);
    expect(component.globalFactorsChanged.emit).toHaveBeenCalled();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.en);
    });

    it('should use the object for French if French', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr-FR');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.fr);
    });

    it('should use the object for German if Swiss German', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('de-CH');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.de);
    });

    it('should set currentColumnWidths.initialHours to 1 if language is English', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('en');
      component.globalBreakColumnWidths.en.initialHours = 1;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.en);
      expect(component.currentColumnWidths.initialHours).toEqual(1);
    });

    it('should set currentColumnWidths.initialHours to 2 if language is French', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr');
      component.globalBreakColumnWidths.fr.initialHours = 2;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.globalBreakColumnWidths.fr);
      expect(component.currentColumnWidths.initialHours).toEqual(2);
    });
  });

  it(`should check that the GlobalFactor column is editable`, () => {
    const fixture = TestBed.createComponent(BreakglobalComponent);

    fixture.detectChanges();

    const globalFactorColumn = fixture.debugElement
      .query(By.css('#gridContainerGlobalFactor'))
      .queryAll(By.directive(DxiDataGridColumnTestDoubleComponent))
      .map((e) => e.injector.get(DxiDataGridColumnTestDoubleComponent))
      .find((c) => c.dataField === 'globalFactor');

    expect(globalFactorColumn.cssClass).toBe('editable-cell');
  });
});
