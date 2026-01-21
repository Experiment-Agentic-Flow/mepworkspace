import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { DownloadsPopupTitleComponent } from './downloads-popup-title.component';
import { DxButtonModule } from 'devextreme-angular';

describe('DownloadsPopupTitleComponent', () => {
  let component: DownloadsPopupTitleComponent;
  let fixture: ComponentFixture<DownloadsPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DownloadsPopupTitleComponent],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsPopupTitleComponent);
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
