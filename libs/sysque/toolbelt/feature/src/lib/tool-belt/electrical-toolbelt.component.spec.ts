import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalToolbeltComponent } from './electrical-toolbelt.component';
import { DxAccordionModule, DxButtonModule, DxNumberBoxModule, DxSwitchModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RotationDirection } from 'libs/sysque/toolbelt/data-access/src/lib/models/rotation-direction';
import { ShiftAction } from 'libs/sysque/toolbelt/data-access/src/lib/models/shift-action';

describe('ElectricalToolbelComponent', () => {
  let component: ElectricalToolbeltComponent;
  let fixture: ComponentFixture<ElectricalToolbeltComponent>;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ElectricalToolbeltComponent, ShiftSegmentComponent,SwitchWithLabelVComponent ,RotateSegmentComponent],
      imports: [DxTemplateModule, DxAccordionModule, DxNumberBoxModule, DxButtonModule, DxSwitchModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(ElectricalToolbeltComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should emit rotation value and direction ', () => {    
      component.emitRotationValue(5,RotationDirection.Left );
      expect(component.rotationValue).toBe(5);
      expect(component.rotationDirection).toBe(RotationDirection.Left);
  })

  it('should emit ShiftAction', () => {    
    const shiftAction: ShiftAction = { toLeftEnd: false, toLeft: true, toRight: false, toRightEnd: false };

    component.emitShiftValue(shiftAction)
    expect(component.shiftAction).toBe(shiftAction);
})

});
