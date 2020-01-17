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

    component.hierarchyLevels = hierarchyLevels;
    component.setHierarchyLevel = hierarchyLevels[0];
    component.hierarchyLevel.nameLogic.validateBlur();

    hierarchyLevels[0].nameLogic.setInitialValue('Level 2');
    component.hierarchyLevel.nameLogic.validateBlur();

    component.setHierarchyLevel = hierarchyLevels[1];
    component.hierarchyLevel.nameLogic.validateBlur();

    component.setHierarchyLevel = hierarchyLevels[2];
    hierarchyLevels[1].nameLogic.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
    component.hierarchyLevel.nameLogic.validateBlur();
  });
});
