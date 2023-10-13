import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { SysQueSharedUiModule } from '../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { PanelSystemComponent } from '../system-options/panel-system/panel-system.component';
import { CableTraySystemComponent } from '../system-options/cable-tray-system/cable-tray-system.component';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { SelectSystemComponent } from '../select-system/select-system.component';
import { RootPathSelectorComponent } from '../root-path-selector/root-path-selector.component';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let store: Store;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        SystemPanelFrameComponent,
        PanelSystemComponent,
        CableTraySystemComponent,
        CategoryScopeComponent,
        SelectSystemComponent,
        RootPathSelectorComponent
       ],
      imports: [SysQueSharedUiModule,],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [provideMockStore({})],


    }).compileComponents();

    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    component.checkBoxConfigs = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change the value of isPanelSystem ', () => {
    component.onValueChanged(null);
    expect(component.isPanelSystem).toBeFalsy();
  });
});
