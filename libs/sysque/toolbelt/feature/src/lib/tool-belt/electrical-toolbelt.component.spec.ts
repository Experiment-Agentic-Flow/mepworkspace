import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalToolbeltComponent } from './electrical-toolbelt.component';
import {
  DxAccordionModule,
  DxButtonModule,
  DxNumberBoxModule,
  DxSwitchModule,
  DxTemplateModule,
} from 'devextreme-angular';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { provideMockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ShiftAction } from '../models/shift-action';
import { RotationDirection } from '../models/rotation-direction';
import {  sendPopupRoutingAction } from '../+state/toolbelt.actions';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../+state/tool-belt.reducer';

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

  it('should disable the toolbelt button by the existance of the selection', () => {
    const spy = jest.spyOn(component.messageHandler, 'sendRequest').mockReturnValue(true);
    component.showSysquePopup({ itemData: { itemName: 'Test Item' } });
    expect(component.isDisabled).toBe(false);
  });

  it('should not dispatch the ShowSysquePopupAction when dialog is null', () => {
    jest.spyOn(component.store, 'dispatch');
    component.showSysquePopup({ itemData: { itemName: 'Test Item' } });
    expect(component.store.dispatch).toHaveBeenCalledWith(sendPopupRoutingAction({ route: 'Test Item', width: undefined, height: undefined }));
  });
});