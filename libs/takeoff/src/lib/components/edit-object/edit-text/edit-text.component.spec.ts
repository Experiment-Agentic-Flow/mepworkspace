import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTextComponent } from './edit-text.component';
import { DxColorBoxModule } from 'node_modules/devextreme-angular';
import { FormsModule } from '@angular/forms';

describe('EditTextComponent', () => {
  let component: EditTextComponent;
  let fixture: ComponentFixture<EditTextComponent>;

  beforeEach(async(() => {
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
});
