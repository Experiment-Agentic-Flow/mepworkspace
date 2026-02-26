import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ReportDownloadOptionsPopupComponent } from './report-download-options-popup.component';
import { By } from '@angular/platform-browser';

describe('ReportDownloadOptionsPopupComponent', () => {
  let component: ReportDownloadOptionsPopupComponent;
  let fixture: ComponentFixture<ReportDownloadOptionsPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportDownloadOptionsPopupComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ReportDownloadOptionsPopupComponent);
    component = fixture.componentInstance;
    component.visible = true;
    component.downloadResultId = 123;
    fixture.detectChanges();
  });

  it('should toggle visible property when toggle() is called', () => {
    component.visible = true;
    component.toggle();
    expect(component.visible).toBe(false);
    component.toggle();
    expect(component.visible).toBe(true);
  });

  it('should emit closePopup when onHidden() is called', () => {
    jest.spyOn(component.closePopup, 'emit');
    component.onHidden();
    expect(component.closePopup.emit).toHaveBeenCalled();
  });
});
