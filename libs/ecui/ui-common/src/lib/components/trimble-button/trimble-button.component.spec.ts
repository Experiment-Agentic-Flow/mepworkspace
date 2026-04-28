import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { TrimbleButtonComponent } from './trimble-button.component';

describe('TrimbleButtonComponent', () => {
  let component: TrimbleButtonComponent;
  let fixture: ComponentFixture<TrimbleButtonComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [ TrimbleButtonComponent ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  // it('should call function on click', () => {
  //   component.onButtonClick();
  //   expect(component.popupVisible).toEqual(true);
  // });
});
