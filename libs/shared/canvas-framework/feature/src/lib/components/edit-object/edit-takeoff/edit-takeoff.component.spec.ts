import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTakeoffComponent } from './edit-takeoff.component';
import { DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';

describe('EditTakeoffComponent', () => {
  let component: EditTakeoffComponent;
  let fixture: ComponentFixture<EditTakeoffComponent>;

  beforeEach(waitForAsync(() => {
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

  it('ngOnInit() should set takeoffitems if needed', () => {
    component.takeoffItems = undefined;
    component.ngOnInit();
    expect(component.takeoffItems).toBeTruthy();
  });

  it('onTakeoffItemChanged() should call setTakeoffItemById', () => {
    const setSpy = spyOn(component, "setTakeoffItemById");
    const fakeEvent = { value: "asdf" };
    component.onTakeoffItemChanged(fakeEvent);
    expect(setSpy).toHaveBeenCalledWith("asdf");
  });

  it('setTakeoffItemById() should NOT set takeoffproperties or call applyChanges()', () => {
    const expected = { id: "bleh", name: "blah"};
    component.takeoffProperties.takeoffItem = expected;
    component.takeoffItems = [{id: "foo"}, {id: "bar"}];
    const applySpy = spyOn(component, "applyChanges");

    component.setTakeoffItemById("42");

    expect(applySpy).not.toHaveBeenCalled();
    expect(component.takeoffProperties.takeoffItem).toEqual({...expected});
  });
});
