import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { ConfirmDownloadPopupActionsComponent } from './confirm-download-popup-actions.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';

describe('ConfirmDownloadPopupActionsComponent', () => {
  let component: ConfirmDownloadPopupActionsComponent;
  let fixture: ComponentFixture<ConfirmDownloadPopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfirmDownloadPopupActionsComponent],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDownloadPopupActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  
  it('should emit cancel event when cancelAction() is called', () => {
    const cancelEmitSpy = jest.spyOn(component.cancel, 'emit');

    component.cancelAction();

    expect(cancelEmitSpy).toHaveBeenCalled();
  });

  it('should emit download event when downloadAction() is called', () => {
    const downloadEmitSpy = jest.spyOn(component.download, 'emit');

    component.downloadAction();

    expect(downloadEmitSpy).toHaveBeenCalled();
  });
});
