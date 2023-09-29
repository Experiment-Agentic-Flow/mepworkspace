import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { DxAccordionComponent, DxTemplateDirective } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { InitializeHangerSpecifications, InitializeSystemDef, InitializeToolbeltAccordionGroups } from '../../../../../../../../apps/sysque-electrical/src/app/+state/toolbelt.actions';
import {  SwitchWithLabelVComponent } from '../../../../../../toolbelt/feature/src/lib/switch-with-label-v/switch-with-label-v.component';
import { ShiftSegmentComponent  } from '../../../../../../toolbelt/feature/src/lib/shift-segment/shift-segment.component';
import { ElectricalToolbeltComponent } from '../../../../../../toolbelt/feature/src/lib/tool-belt/electrical-toolbelt.component';
import { RotateSegmentComponent  } from '../../../../../../toolbelt/feature/src/lib/rotate-segment/rotate-segment.component';
import { toolGroupsData } from '../../../../../../toolbelt/data-access/src/lib/domain/data/tool-items.data';
import { ToolBeltState } from '../../../../../../../../apps/sysque-electrical/src/app/+state/tool-belt.reducer';

const initialState = {
  toolItemGroups: toolGroupsData,
};

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let store: Store<ToolBeltState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AppShellComponent,
        ElectricalToolbeltComponent,
        SwitchWithLabelVComponent,
        ShiftSegmentComponent,
        RotateSegmentComponent,
        DxAccordionComponent,
        DxTemplateDirective,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

      providers: [
        provideMockStore({
          initialState,
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should unsubscribe on destroy', () => {
    component.ngOnDestroy();
    expect(component.toolBeltItemsSub.closed).toEqual(true);
  });

  it('should dispatch InitializeToolbeltAccordionGroups, InitializeSystemDef, and InitializeHangerSpecifications on init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeToolbeltAccordionGroups());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemDef());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeHangerSpecifications());
  });

  it('should unsubscribe from toolBeltItems$ on destroy', () => {
    jest.spyOn(component.toolBeltItemsSub, 'unsubscribe');
    component.ngOnDestroy();
    expect(component.toolBeltItemsSub.unsubscribe).toHaveBeenCalled();
  });
});
