import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalToolbeltComponent } from './electrical-toolbelt.component';
import {
  DxAccordionModule,
  DxButtonModule,
  DxNumberBoxModule,
  DxSwitchModule,
  DxTemplateHost,
  DxTemplateModule,
} from 'devextreme-angular';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ShiftAction } from '../models/shift-action';
import { RotationDirection } from '../models/rotation-direction';
import { ShowSysquePopupAction } from '../+state/toolbelt.actions';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { AboutDialogComponent } from '../about-dialog/about-dialog.component';
import { AboutInfo } from '../models/about-info';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { ImportScheduleComponent } from '../import-schedule/import-schedule.component';
import { ImportScheduleInfo } from '../models/import-schedule-model';

const initialState = {
  toolItemGroups: [],
};
describe('ElectricalToolbelComponent', () => {
  let component: ElectricalToolbeltComponent;
  let fixture: ComponentFixture<ElectricalToolbeltComponent>;
  let store: Store<ToolBeltState>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ElectricalToolbeltComponent,
        ShiftSegmentComponent,
        SwitchWithLabelVComponent,
        RotateSegmentComponent,
      ],
      imports: [DxTemplateModule, DxAccordionModule, DxNumberBoxModule, DxButtonModule, DxSwitchModule],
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
    fixture = TestBed.createComponent(ElectricalToolbeltComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit rotation value and direction ', () => {
    component.emitRotationValue(5, RotationDirection.Left);
    expect(component.rotationValue).toBe(5);
    expect(component.rotationDirection).toBe(RotationDirection.Left);
  });

  it('should emit ShiftAction', () => {
    const shiftAction: ShiftAction = { toLeftEnd: false, toLeft: true, toRight: false, toRightEnd: false };

    component.emitShiftValue(shiftAction);
    expect(component.shiftAction).toBe(shiftAction);
  });

  it('show Popup should dispatch ShowSysquePopupAction', () => {
    const event = { itemData: { itemName: "About Electrical" } };
    const sysquePopupConfig = new SysquePopupConfig();
    sysquePopupConfig.component = AboutDialogComponent;
    sysquePopupConfig.data = new AboutInfo();
    (sysquePopupConfig.data as AboutInfo).companyName = 'Trimble Inc';
    (sysquePopupConfig.data as AboutInfo).productName = 'SysQue Electrcial';
    (sysquePopupConfig.data as AboutInfo).version = '1.0.2';
    (sysquePopupConfig.data as AboutInfo).copyrights = '© Copyright 2023, Trimble Inc.';
    (sysquePopupConfig.data as AboutInfo).useremail = 'dummyuser@trimble.com';
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 700;
    sysquePopupConfig.height = 700;
    sysquePopupConfig.title = 'SysQue Electrcial';
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
    jest.spyOn(store, 'dispatch');
    component.showSysquePopup(event);

    expect(store.dispatch).toHaveBeenCalledWith(ShowSysquePopupAction({ sysquePopupConfig: sysquePopupConfig }));
  });
});
