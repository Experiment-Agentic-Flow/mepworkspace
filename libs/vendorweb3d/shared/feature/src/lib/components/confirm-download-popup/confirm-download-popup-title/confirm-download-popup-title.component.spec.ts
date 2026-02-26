import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { ConfirmDownloadPopupTitleComponent } from './confirm-download-popup-title.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';

describe('ConfirmDownloadPopupTitleComponent', () => {
  let component: ConfirmDownloadPopupTitleComponent;
  let fixture: ComponentFixture<ConfirmDownloadPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfirmDownloadPopupTitleComponent],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDownloadPopupTitleComponent);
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
