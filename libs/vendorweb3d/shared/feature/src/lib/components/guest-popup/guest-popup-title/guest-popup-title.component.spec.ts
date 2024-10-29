import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuestPopupTitleComponent } from './guest-popup-title.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('GuestPopupTitleComponent', () => {
  let component: GuestPopupTitleComponent;
  let fixture: ComponentFixture<GuestPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GuestPopupTitleComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GuestPopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close is called', () => {
    jest.spyOn(component.closePopup, 'emit');
    component.close();
    expect(component.closePopup.emit).toHaveBeenCalled();
  });
});
