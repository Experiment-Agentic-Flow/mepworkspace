import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef, ElementRef, provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { WorkBreakdownStructuresConfig } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { HierarchyLevel } from '../../../hierarchy-level';
import { TextInputComponent, TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';
import { WbsComponent } from '../../../containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../../wbs-items-container/wbs-items-container.component';
import { WbsSettingsComponent } from '../wbs-settings.component';
import { WbsSettingsLevelComponent } from './wbs-settings-level.component';

describe('WbsSettingsLevelComponent', () => {
  let component: WbsSettingsLevelComponent;
  let fixture: ComponentFixture<WbsSettingsLevelComponent>;

  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UiCommonModule,
        RouterTestingModule,
        FormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        WbsSettingsLevelComponent,
        WbsSettingsComponent,
        WbsComponent,
        WbsItemRowComponent,
        WbsItemsContainerComponent,
      ],
      providers: [
        { provide: Store },
        { provide: CostLibraryConfig, useValue: {} },
        { provide: WorkBreakdownStructuresConfig, useValue: {} },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(WbsSettingsLevelComponent);
    component = fixture.componentInstance;
    component.hierarchyLevel = new HierarchyLevel();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('validateHierarchyLevelBlur', () => {
    it('should clear error code and emit hasError false when all hierarchy level names are unique', () => {
      const hierarchyLevels: HierarchyLevel[] = [];
      let hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '1';
      hierarchyLevel.nameLogic.setInitialValue('Level 1');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '2';
      hierarchyLevel.nameLogic.setInitialValue('Level 2');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '3';
      hierarchyLevel.nameLogic.setInitialValue('Level 3');
      hierarchyLevels.push(hierarchyLevel);

      const hasErrorSpy = jest.spyOn(component.hasError, 'emit');
      component.hierarchyLevels = hierarchyLevels;
      component.setHierarchyLevel = hierarchyLevels[0];

      component.hierarchyLevel.nameLogic.validateBlur();

      expect(hierarchyLevels[0].nameLogic.errorCode).toBe('');
      expect(hierarchyLevels[1].nameLogic.errorCode).toBe('');
      expect(hierarchyLevels[2].nameLogic.errorCode).toBe('');
      expect(hasErrorSpy).toHaveBeenCalledWith(false);
      expect(hasErrorSpy).not.toHaveBeenCalledWith(true);
    });

    it('should set errorCode to wbsHierarchyLevelAlreadyExists and emit hasError true when duplicate names exist', () => {
      const hierarchyLevels: HierarchyLevel[] = [];
      let hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '1';
      hierarchyLevel.nameLogic.setInitialValue('Level 2');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '2';
      hierarchyLevel.nameLogic.setInitialValue('Level 2');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '3';
      hierarchyLevel.nameLogic.setInitialValue('Level 3');
      hierarchyLevels.push(hierarchyLevel);

      const hasErrorSpy = jest.spyOn(component.hasError, 'emit');
      component.hierarchyLevels = hierarchyLevels;
      component.setHierarchyLevel = hierarchyLevels[0];

      component.hierarchyLevel.nameLogic.validateBlur();

      expect(hierarchyLevels[0].nameLogic.errorCode).toBe('wbsHierarchyLevelAlreadyExists');
      expect(hasErrorSpy).toHaveBeenCalledWith(true);
    });

    it('should return true and clear error when all duplicates already have errors', () => {
      const hierarchyLevels: HierarchyLevel[] = [];
      let hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '1';
      hierarchyLevel.nameLogic.setInitialValue('Level 2');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '2';
      hierarchyLevel.nameLogic.setInitialValue('Level 2');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '3';
      hierarchyLevel.nameLogic.setInitialValue('Level 3');
      hierarchyLevels.push(hierarchyLevel);

      component.hierarchyLevels = hierarchyLevels;
      component.setHierarchyLevel = hierarchyLevels[2];

      // Pre-mark duplicates as already having errors
      hierarchyLevels[1].nameLogic.errorCode = 'wbsHierarchyLevelAlreadyExists';

      const result = component.hierarchyLevel.nameLogic.validateBlur();

      expect(result).toBe(true);
      expect(component.hierarchyLevel.nameLogic.hasError).toBeFalsy();
    });
  });

  describe('hierarchyLevelNameChanged', () => {
    it('should set default name via translation and emit saveHierarchy when hierarchy level name is empty', () => {
      const hierarchyLevels: HierarchyLevel[] = [];
      let hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '1';
      hierarchyLevel.nameLogic.setInitialValue('Level 1');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '2';
      hierarchyLevel.nameLogic.setInitialValue('Level 2');
      hierarchyLevels.push(hierarchyLevel);

      hierarchyLevel = new HierarchyLevel();
      hierarchyLevel.id = '3';
      hierarchyLevel.nameLogic.setInitialValue('Level 3');
      hierarchyLevels.push(hierarchyLevel);

      component.hierarchyLevels = hierarchyLevels;
      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '1';
      component.hierarchyLevel.levelNumber = 1;
      component.hierarchyLevel.nameLogic.setInitialValue('');

      const saveHierarchySpy = jest.spyOn(component.saveHierarchy, 'emit');

      component.hierarchyLevelNameChanged();

      expect(component.hierarchyLevel.nameLogic.hasValue).toBeTruthy();
      expect(saveHierarchySpy).toHaveBeenCalledTimes(1);
    });

    it('should emit saveHierarchy and set default name when name is empty, even with a custom textInput', () => {
      component.hierarchyLevels = [];
      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '3';
      component.hierarchyLevel.levelNumber = 3;

      const saveHierarchySpy = jest.spyOn(component.saveHierarchy, 'emit');
      let object: ChangeDetectorRef;
      component.textInput = new TextInputComponent(object);
      const nativeElement = 'new';
      component.textInput.input = new ElementRef(nativeElement);
      component.textInput.input.nativeElement = { style: { width: '50%', minWidth: '30px' }, focus: jest.fn() };

      component.hierarchyLevelNameChanged();

      expect(saveHierarchySpy).toHaveBeenCalledTimes(1);
      expect(component.hierarchyLevel.nameLogic.hasValue).toBeTruthy();
    });

    it('should emit saveHierarchy without changing name when hierarchy level already has a value', () => {
      component.hierarchyLevels = [];
      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '2';
      component.hierarchyLevel.nameLogic.setInitialValue('Level 2');

      const saveHierarchySpy = jest.spyOn(component.saveHierarchy, 'emit');

      component.hierarchyLevelNameChanged();

      expect(saveHierarchySpy).toHaveBeenCalledTimes(1);
      expect(component.hierarchyLevel.nameLogic.value).toBe('Level 2');
    });
  });

  describe('validateHierarchyLevelKey', () => {
    it('should return true and emit hasError false when name is empty or within allowed length', () => {
      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '1';
      component.hierarchyLevel.nameLogic.setInitialValue('');
      const emitSpy = jest.spyOn(component.hasError, 'emit');

      expect(component.validateHierarchyLevelKey()).toBeTruthy();
      expect(emitSpy).toHaveBeenCalledWith(false);
      expect(component.hierarchyLevel.nameLogic.errorCode).toBe('');
    });

    it('should return false, set fieldMustBeFewerChars errorCode, and emit hasError true when name exceeds max length', () => {
      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '2';
      component.hierarchyLevel.nameLogic.setInitialValue('A large name for hierarchy level to test error');
      const emitSpy = jest.spyOn(component.hasError, 'emit');

      expect(component.validateHierarchyLevelKey()).toBeFalsy();

      expect(component.hierarchyLevel.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.hierarchyLevel.nameLogic.errorArgs).toEqual({
        maxLength: component.consts.maxLengths.wbsTypeName,
      });
      expect(emitSpy).toHaveBeenCalledWith(true);
    });

    it('should return true and emit hasError false when name is valid and within length', () => {
      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '3';
      component.hierarchyLevel.nameLogic.setInitialValue('Level 3');
      const emitSpy = jest.spyOn(component.hasError, 'emit');

      expect(component.validateHierarchyLevelKey()).toBeTruthy();

      expect(component.hierarchyLevel.nameLogic.errorCode).toBe('');
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onFocus', () => {
    it('should emit hasError false when focused textInput has no error', () => {
      const emitSpy = jest.spyOn(component.hasError, 'emit');
      const textInput = new TextInputComponent(null);
      textInput.textInput = new TextInputLogic();
      textInput.textInput.errorCode = '';

      component.onFocus(textInput);

      expect(emitSpy).toHaveBeenCalledWith(false);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit hasError true when focused textInput has an error', () => {
      const emitSpy = jest.spyOn(component.hasError, 'emit');
      const textInput = new TextInputComponent(null);
      textInput.textInput = new TextInputLogic();
      textInput.textInput.setInitialValue('A large name for hierarchy level to test error');
      textInput.textInput.errorCode = 'fieldMustBeFewerChars';

      component.onFocus(textInput);

      expect(emitSpy).toHaveBeenCalledWith(true);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });
});
