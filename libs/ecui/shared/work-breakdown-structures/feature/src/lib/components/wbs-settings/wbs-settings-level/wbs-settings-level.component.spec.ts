import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryConfig, SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { HierarchyLevel, WbsItemsFacade, WorkBreakdownStructuresConfig } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { TextInputComponent, TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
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
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return;
      },
      loadAllSystemWbses() {}
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },
      get getUpdated$() {
        return of([]);
      },
      clearUpdatedWbsItem() {},
      loadAll() {}
    };

    await TestBed.configureTestingModule({
      imports: [UiCommonModule, RouterTestingModule, FormsModule, HttpClientTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, StoreModule.forRoot({})
      ],
      declarations: [
        WbsSettingsLevelComponent,
        WbsSettingsComponent,
        WbsComponent,
        WbsItemRowComponent,
        WbsItemsContainerComponent
      ],
      providers: [
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: CostLibraryConfig, useValue: {} },
        { provide: WorkBreakdownStructuresConfig, useValue: {} },
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsLevelComponent);
    component = fixture.componentInstance;
    component.hierarchyLevel = new HierarchyLevel();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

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

  it('Should focus based on hierarchy level',()=>{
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
    let event= null;
    component.hierarchyLevelNameChanged();

    const spy = spyOn(component.saveHierarchy, 'emit').and.callThrough();
    component.textInput.input.nativeElement= { style: { width: '50%', minWidth: '30px' }, focus: () => { } };
    event= {} as FocusEvent;
    component.hierarchyLevelNameChanged();
    expect(spy).toHaveBeenCalled();

    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '2';
    component.hierarchyLevel.nameLogic.setInitialValue('Level 2');
    component.hierarchyLevelNameChanged();
    expect(spy).toHaveBeenCalled();

    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '3';
    component.hierarchyLevel.levelNumber=1213221424654351737157812354467425831;
    component.hierarchyLevel.nameLogic.errorCode = 'fieldMustBeFewerChars';
    let object: ChangeDetectorRef;
    component.textInput=new TextInputComponent(object);
    const nativeElement="new";
    component.textInput.input=new ElementRef(nativeElement);
    component.textInput.input.nativeElement= { style: { width: '50%', minWidth: '30px' }, focus: () => { } };
    component.hierarchyLevelNameChanged();
    expect(spy).toHaveBeenCalled();

  });

  it('Should focus based on hierarchy level',()=>{

    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '1';
    component.hierarchyLevel.nameLogic.setInitialValue('');
    let emitSpy= spyOn(component.hasError,"emit");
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

  it('Should emit error when textinput is focused',()=>{
    let emitSpy= spyOn(component.hasError,"emit");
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
