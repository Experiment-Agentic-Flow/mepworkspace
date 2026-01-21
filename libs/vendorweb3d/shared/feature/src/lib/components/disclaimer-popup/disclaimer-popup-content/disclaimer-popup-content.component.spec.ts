import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DisclaimerPopupContentComponent } from './disclaimer-popup-content.component';

describe('DisclaimerPopupContentComponent', () => {
  let component: DisclaimerPopupContentComponent;
  let fixture: ComponentFixture<DisclaimerPopupContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DisclaimerPopupContentComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DisclaimerPopupContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
