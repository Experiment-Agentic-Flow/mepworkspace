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

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [UiCommonModule, RouterTestingModule, FormsModule, HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, StoreModule.forRoot({}), WbsSettingsLevelComponent,
        WbsSettingsComponent,
        WbsComponent,
        WbsItemRowComponent,
        WbsItemsContainerComponent
      ],
      providers: [
        { provide: Store },
        { provide: CostLibraryConfig, useValue: {} },
        { provide: WorkBreakdownStructuresConfig, useValue: {} },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsLevelComponent);
    component = fixture.componentInstance;
    component.hierarchyLevel = new HierarchyLevel();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('validateHierarchyLevelBlur', () => {
    it('should validate hierarchy level blur', () => {
      const hierarchyLevels = [];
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

      component.setHierarchyLevel = undefined;

      component.hierarchyLevels = hierarchyLevels;
      component.setHierarchyLevel = hierarchyLevels[0];
      component.hierarchyLevel.nameLogic.validateBlur();

      hierarchyLevels[0].nameLogic.setInitialValue('Level 2');
      component.hierarchyLevel.nameLogic.validateBlur();

      component.setHierarchyLevel = hierarchyLevels[1];
      component.hierarchyLevel.nameLogic.validateBlur();

      component.setHierarchyLevel = hierarchyLevels[2];
      hierarchyLevels[1].nameLogic.errorCode = 'wbsHierarchyLevelAlreadyExists';
      component.hierarchyLevel.nameLogic.validateBlur();
      expect(component.hierarchyLevel.nameLogic.hasError).toBeFalsy();
    });
  });

  describe('hierarchyLevelNameChanged', () => {
    it('should emit saveHierarchy when hierarchy level name changes', () => {
      const hierarchyLevels = [];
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
      component.hierarchyLevel.nameLogic.setInitialValue('');
      let event = null;
      component.hierarchyLevelNameChanged();

      const spy = jest.spyOn(component.saveHierarchy, 'emit');
      component.textInput.input.nativeElement = { style: { width: '50%', minWidth: '30px' }, focus: () => { } };
      event = {} as FocusEvent;
      component.hierarchyLevelNameChanged();
      expect(spy).toHaveBeenCalled();

      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '2';
      component.hierarchyLevel.nameLogic.setInitialValue('Level 2');
      component.hierarchyLevelNameChanged();
      expect(spy).toHaveBeenCalled();

      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '3';
      component.hierarchyLevel.levelNumber = 1213221424654351737157812354467425831;
      component.hierarchyLevel.nameLogic.errorCode = 'fieldMustBeFewerChars';
      let object: ChangeDetectorRef;
      component.textInput = new TextInputComponent(object);
      const nativeElement = "new";
      component.textInput.input = new ElementRef(nativeElement);
      component.textInput.input.nativeElement = { style: { width: '50%', minWidth: '30px' }, focus: () => { } };
      component.hierarchyLevelNameChanged();
      expect(spy).toHaveBeenCalled();

    });
  });

  describe('validateHierarchyLevelKey', () => {
    it('should validate hierarchy level key when the name is too long', () => {
      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '1';
      component.hierarchyLevel.nameLogic.setInitialValue('');
      let emitSpy = jest.spyOn(component.hasError,"emit");
      expect(component.validateHierarchyLevelKey()).toBeTruthy();
      expect(emitSpy).toHaveBeenCalled();

      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '2';
      component.hierarchyLevel.nameLogic.setInitialValue('A large name for hierarchy level to test error');
      expect(component.validateHierarchyLevelKey()).toBeFalsy();
      expect(component.hierarchyLevel.nameLogic.errorCode).toBe('fieldMustBeFewerChars');

      component.hierarchyLevel = new HierarchyLevel();
      component.hierarchyLevel.id = '3';
      component.hierarchyLevel.nameLogic.setInitialValue('Level 3');
      expect(component.validateHierarchyLevelKey()).toBeTruthy();
      expect(emitSpy).toHaveBeenCalled();

    });
  });

  describe('onFocus', () => {
    it('should emit error when textinput is focused',()=>{
      let emitSpy = jest.spyOn(component.hasError,"emit");
      let textInput = new TextInputComponent(null);
      textInput.textInput = new TextInputLogic();
      textInput.textInput.errorCode = "";
      component.onFocus(textInput);
      expect(emitSpy).toHaveBeenCalledWith(false);

      textInput.textInput.setInitialValue('A large name for hierarchy level to test error');
      textInput.textInput.errorCode = "fieldMustBeFewerChars";
      component.onFocus(textInput);
      expect(emitSpy).toHaveBeenCalledWith(true);
    })
  });
});
