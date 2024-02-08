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
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';

const initialState = {
  toolItemGroups: [],
};
describe('ElectricalToolbeltComponent', () => {
  let component: ElectricalToolbeltComponent;
  let fixture: ComponentFixture<ElectricalToolbeltComponent>;
  let store: Store<ToolBeltState>;
  let facade: IToolbeltFacade;
  facade = {} as IToolbeltFacade;
  facade.sendPopupRoutingAction = jest.fn();
  facade.sendRequest = jest.fn();
  facade.getProcessStatus = jest.fn();
  facade.selectProcessFitting =jest.fn().mockReturnValue(of({value: false}) );
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.updateLocalStorage = jest.fn();
  facade.updateOnlyFitting = jest.fn();
  facade.selectOnlyUpdatedFitting = jest.fn().mockReturnValue(of({value: true}));

   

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
        { provide: TOOLBELT_FACADE_TOKEN, useValue: facade },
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

  it('should emit rotation value and direction', () => {
    const value = 5;
    const direction = RotationDirection.Left;

    component.emitRotationValue(value, direction);

    expect(component.rotationValue).toBe(value);
    expect(component.rotationDirection).toBe(direction);
  });

  it('should emit ShiftAction', () => {
    const shiftAction: ShiftAction = { toLeftEnd: false, toLeft: true, toRight: false, toRightEnd: false };

    component.emitShiftValue(shiftAction);

    expect(component.shiftAction).toBe(shiftAction);
  });

  it('should handle showSysquePopup call for "Add Data Parameters"', () => {
    const event = { itemData: { itemName: 'Add Data Parameters', items: [{ disabled: false }] } };
    const sendRequestSpy = jest.spyOn(facade, 'sendRequest').mockReturnValue(true);
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');

    component.showSysquePopup(event);

    expect(sendRequestSpy).toHaveBeenCalledWith('SelectionExists');
    expect(event.itemData.items[0].disabled).toBe(false);
    expect(component.itemName).toBe(event.itemData.itemName);
    expect(sendPopupRoutingActionSpy).not.toHaveBeenCalled();
  });

  it('should handle showSysquePopup call for other item names', () => {
    const event = { itemData: { itemName: 'Test Item', items: [] } };
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');

    component.showSysquePopup(event);

    expect(component.itemName).toBe(event.itemData.itemName);
    expect(sendPopupRoutingActionSpy).toHaveBeenCalledWith(event.itemData.itemName, undefined, undefined);
  });

  it('should update only fitting process when process toggle changes', () => {
    // Arrange
    const event = [null, true];
    component.dockedState.selectedCategory='';
    component.dockedState.onlyFittingProcess=false;
    const selectedCategory = 'Conduit';
    const response = { value: true };
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateOnlyFittingSpy = jest.spyOn(facade, 'updateOnlyFitting');
    const selectOnlyUpdatedFittingSpy = jest.spyOn(facade, 'selectOnlyUpdatedFitting');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
   
  
    // Act
    component.onProcessToggleChange(event);
  
    // Assert
    expect(sendPopupRoutingActionSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(updateOnlyFittingSpy).toHaveBeenCalledWith(selectedCategory, true);
    expect(selectOnlyUpdatedFittingSpy).toHaveBeenCalled();
    expect(component.dockedState.onlyFittingProcess).toBe(response.value);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });
});