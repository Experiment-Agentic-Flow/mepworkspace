import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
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
import { Router } from '@angular/router';

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let store: Store;
  let router: Router;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        SystemPanelFrameComponent,
        PanelSystemComponent,
        CableTraySystemComponent,
        CategoryScopeComponent,
        SelectSystemComponent,
        RootPathSelectorComponent,
      ],
      imports: [SysQueSharedUiModule, RouterTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        provideMockStore({}),
        {
          provide: Router,
          useValue: {
            navigate: jest.fn(),
          },
        },
      ],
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

  it('should navigate to "Create System" dialog', () => {
    const router = TestBed.inject(Router);
    component.handleContextMenuItem('Create System');
    expect(router.navigate).toHaveBeenCalledWith(['dialog', 'create-system-dialog']);
  });

  it('should navigate to "Rename System" dialog', () => {
    const router = TestBed.inject(Router);
    component.handleContextMenuItem('Rename System');
    expect(router.navigate).toHaveBeenCalledWith(['dialog', 'rename-system-dialog']);
  });

  it('should navigate to "Remove System" dialog', () => {
    const router = TestBed.inject(Router);
    component.handleContextMenuItem('Remove System');
    expect(router.navigate).toHaveBeenCalledWith(['dialog', 'remove-system-dialog']);
  });
});
