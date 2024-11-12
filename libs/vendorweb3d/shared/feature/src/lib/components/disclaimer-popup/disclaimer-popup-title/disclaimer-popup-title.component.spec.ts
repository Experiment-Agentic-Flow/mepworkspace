import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisclaimerPopupTitleComponent } from './disclaimer-popup-title.component';

describe('DisclaimerPopupTitleComponent', () => {
  let component: DisclaimerPopupTitleComponent;
  let fixture: ComponentFixture<DisclaimerPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DisclaimerPopupTitleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DisclaimerPopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close() is called', () => {
    const closePopupEmitSpy = jest.spyOn(component.closePopup, 'emit');

    component.close();

    expect(closePopupEmitSpy).toHaveBeenCalled();
  });
});
