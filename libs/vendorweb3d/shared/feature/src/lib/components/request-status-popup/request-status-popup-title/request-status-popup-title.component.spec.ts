import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { RequestStatusPopupTitleComponent } from './request-status-popup-title.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';

describe('RequestStatusPopupTitleComponent', () => {
  let component: RequestStatusPopupTitleComponent;
  let fixture: ComponentFixture<RequestStatusPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestStatusPopupTitleComponent],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RequestStatusPopupTitleComponent);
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
