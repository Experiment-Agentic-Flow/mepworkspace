import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BscomponentComboboxComponent } from './bscomponent-combobox.component';

describe('BscomponentComboboxComponent', () => {
  let component: BscomponentComboboxComponent;
  let fixture: ComponentFixture<BscomponentComboboxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BscomponentComboboxComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BscomponentComboboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
