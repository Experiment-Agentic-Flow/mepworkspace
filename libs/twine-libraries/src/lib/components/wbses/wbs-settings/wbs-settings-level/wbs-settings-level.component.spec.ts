import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsSettingsLevelComponent } from './wbs-settings-level.component';
import { TwineCommonModule } from 'libs/twine-libraries/src/lib/common/twine-common.module';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StoreModule, Store } from '@ngrx/store';
import { WbsSettingsComponent, HierarchyLevel } from '../wbs-settings.component';
import { WbsComponent } from 'libs/twine-libraries/src/lib/containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../../wbs-items-container/wbs-items-container.component';
import { WbsItemsFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemVM } from 'apps/twineui/src/app/viewModel/item';
import { TextInput1Component } from 'libs/twine-libraries/src/lib/common/reactive/TextInput1Component';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';
import { ChangeDetectorRef, ElementRef } from '@angular/core';

describe('WbsSettingsLevelComponent', () => {
  let component: WbsSettingsLevelComponent;
  let fixture: ComponentFixture<WbsSettingsLevelComponent>;
  let wbsItem: WbsTypeDto;
  let wbsSettings: HierarchyLevel;

  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });

  beforeEach(async(() => {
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

    TestBed.configureTestingModule({
      imports: [TwineCommonModule, RouterTestingModule, FormsModule, HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init(), StoreModule.forRoot({})],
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
        { provide: TwinePersistConfigService, useValue: {} }
      ]
    }).compileComponents();
  }));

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
    let hierarchyLevels = [];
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
  });

  it('Should focus based on hierarchy level',()=>{
    let hierarchyLevels = [];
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
    component.hierarchyLevelFocusOut(event);

    const spy = spyOn(component.saveHierarchy, 'emit').and.callThrough();
    component.textInput.input.nativeElement= { style: { width: '50%', minWidth: '30px' }, focus: () => { } };
    event= {} as FocusEvent;
    component.hierarchyLevelFocusOut(event);
    expect(spy).toHaveBeenCalled();

    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '2';
    component.hierarchyLevel.nameLogic.setInitialValue('Level 2');
    component.hierarchyLevelFocusOut(event);
    expect(spy).toHaveBeenCalled();

    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '3';
    component.hierarchyLevel.levelNo=1213221424654351737157812354467425831;
    component.hierarchyLevel.nameLogic.errorCode = 'fieldMustBeFewerChars';
    let object: ChangeDetectorRef;
    component.textInput=new TextInputComponent(object);
    let nativeElement="new";
    component.textInput.input=new ElementRef(nativeElement);
    component.textInput.input.nativeElement= { style: { width: '50%', minWidth: '30px' }, focus: () => { } };
    component.hierarchyLevelFocusOut(event);
    expect(spy).toHaveBeenCalled();
    
  });

  it('Should focus based on hierarchy level',()=>{
    
    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '1';
    component.hierarchyLevel.nameLogic.setInitialValue('');
    expect(component.validateHierarchyLevelKey()).toBeTruthy();

    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '2';
    component.hierarchyLevel.nameLogic.setInitialValue('A large name for hierarchy level to test error');
    expect(component.validateHierarchyLevelKey()).toBeFalsy();
    expect(component.hierarchyLevel.nameLogic.errorCode).toBe('fieldMustBeFewerChars');

    component.hierarchyLevel = new HierarchyLevel();
    component.hierarchyLevel.id = '3';
    component.hierarchyLevel.nameLogic.setInitialValue('Level 3');
    expect(component.validateHierarchyLevelKey()).toBeTruthy();
  });
});
