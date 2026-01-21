import { CommonModule } from '@angular/common';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CanvasAlertComponent } from './canvas-alert.component';

describe('CanvasAlertComponent', () => {
  let component: CanvasAlertComponent;
  let fixture: ComponentFixture<CanvasAlertComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeDefined();
  });

  it('onCloseButtonClicked should emit', () => {
    jest.spyOn(component.closeButtonClicked, 'emit');

    component.onCloseButtonClicked();

    expect(component.closeButtonClicked.emit).toHaveBeenCalled();
  });
});
