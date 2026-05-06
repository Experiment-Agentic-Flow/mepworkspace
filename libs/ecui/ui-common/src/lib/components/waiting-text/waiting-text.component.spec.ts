import { HttpClientModule } from "@angular/common/http";
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { RouterTestingModule } from "@angular/router/testing";
import { WaitingTextLogic } from '@hcworkspace/ecui/utils-common';
import { WaitingTextComponent } from "./waiting-text.component";

describe('WaitingTextComponent', () => {
  let component: WaitingTextComponent;
  let fixture: ComponentFixture<WaitingTextComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [WaitingTextComponent, RouterTestingModule, FormsModule, HttpClientModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WaitingTextComponent);
    component = fixture.componentInstance;
    component.waitingTextLogic = new WaitingTextLogic("message");
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('getBackgroundColor', () => {
    it('should return white when backgroundColor is not set', () => {
      component.backgroundColor = undefined;
      component.getBackgroundColor;
      expect(component.getBackgroundColor).toBe('white')
      fixture.detectChanges();

      component.backgroundColor = "grey"
      component.getBackgroundColor;
      expect(component.getBackgroundColor).toBe('grey');
    });
  });

  describe('waitingTextLogic', () => {
    it('should start and stop waiting when waitingTextLogic is updated', () => {
      component.waitingTextLogic._dotDotDot = "abc";
      component.waitingTextLogic.start(3);
      fixture.detectChanges();

      component.waitingTextLogic.start(undefined);
      fixture.detectChanges();

      component.waitingTextLogic.stop()
      expect(component.waitingTextLogic.waiting).toBeFalsy();
    });
  });

});
