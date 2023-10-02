import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { DxAccordionComponent, DxTemplateDirective } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { InitializeHangerSpecifications, InitializeSystemDef, InitializeToolbeltAccordionGroups, ToolBeltState, toolGroupsData } from '@hcworkspace/sysque/toolbelt/data-access';
import { ElectricalToolbeltComponent } from '../tool-belt/electrical-toolbelt.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';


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




  it('should dispatch InitializeToolbeltAccordionGroups, InitializeSystemDef, and InitializeHangerSpecifications on init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeToolbeltAccordionGroups());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemDef());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeHangerSpecifications());
  });

 
});
