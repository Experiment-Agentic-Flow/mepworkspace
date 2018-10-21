import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTakeoffComponent } from './edit-takeoff.component';
import { DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule } from 'node_modules/devextreme-angular';
import { FormsModule } from '@angular/forms';

describe('EditTakeoffComponent', () => {
  let component: EditTakeoffComponent;
  let fixture: ComponentFixture<EditTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditTakeoffComponent ],
      imports: [
        DxColorBoxModule,
        FormsModule,
        DxTextBoxModule,
        DxSelectBoxModule
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditTakeoffComponent);
    component = fixture.componentInstance;
    component.takeoffProperties = {
      targetId: 'targetId',
      objectId: 'objectId',
      groupId: 'groupdId',
      adder: 0,
      elevation: 0,
      length: 0,
      isIsometric: false,
      takeoffId: '',
      takeoffItem: {id: '', name: 'none'},
      counted: true
    };

    component.takeoffItems = [
      {
        id: '',
        name: 'none',
        icon: 'far fa-meh',
        color: '#d1d1d1'
      }
    ];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set item by id', () => {
    component.setTakeoffItemById('');
    expect(component.takeoffProperties.takeoffItem.id).toEqual('');
    expect(component.takeoffProperties.takeoffItem.name).toEqual('none');
  })
});
