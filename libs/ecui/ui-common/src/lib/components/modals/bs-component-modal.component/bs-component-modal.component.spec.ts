import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { BsComponentModalComponent } from './bs-component-modal.component';

describe('BsComponentModalComponent', () => {
  let component: BsComponentModalComponent;
  let fixture: ComponentFixture<BsComponentModalComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [BsComponentModalComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsComponentModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('show and hide modal dialog', () => {
    component.closeClickOutside = true;
    component.show();
    expect(document.getElementById(component.id).classList.contains('show')).toBeTruthy();

    component.closeClickOutside = false;
    component.show();
    expect(document.getElementById(component.id).classList.contains('show')).toBeTruthy();

    component.modalDialog = false;
    component.show();
    expect(document.getElementById(component.id).classList.contains('show')).toBeTruthy();

    component.hide();
    expect(document.getElementById(component.id).classList.contains('hide')).toBeFalsy();
  });
});
