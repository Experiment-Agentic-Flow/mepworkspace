import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTextComponent } from './edit-text.component';
import { DxColorBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';

describe('EditTextComponent', () => {
  let component: EditTextComponent;
  let fixture: ComponentFixture<EditTextComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ EditTextComponent ],
      imports: [DxColorBoxModule, FormsModule]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditTextComponent);
    component = fixture.componentInstance;

    component.textProperties = {
      objectId: 'objectId',
      groupId: 'groupId',
      fontFamily: 'wingdings',
      fontSize: '12px',
      text: 'text'
    };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('applyChanges() should emit text properties', () => {
    const emitSpy = spyOn(component.textChanged, 'emit');
    component.applyChanges();
    expect(emitSpy).toHaveBeenCalledWith(component.textProperties);
  });
});
