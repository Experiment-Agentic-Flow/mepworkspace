import { HttpClientModule } from "@angular/common/http";
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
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
    jest.resetAllMocks();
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
      expect(component.getBackgroundColor).toBe('white');
    });

    it('should return the configured color when backgroundColor is set', () => {
      component.backgroundColor = 'grey';
      expect(component.getBackgroundColor).toBe('grey');
    });
  });

  describe('waitingTextLogic', () => {
    it('should initialize with waiting false and the provided message when created', () => {
      expect(component.waitingTextLogic.waiting).toBe(false);
      expect(component.waitingTextLogic.message).toBe('message');
    });

    it('should set waiting to false when stop is called after start', () => {
      component.waitingTextLogic.start(3);
      component.waitingTextLogic.stop();
      expect(component.waitingTextLogic.waiting).toBe(false);
    });

    it('should not render the waiting div when waiting is false', () => {
      component.waitingTextLogic.waiting = false;
      fixture.detectChanges();
      const div = fixture.debugElement.query(By.css('.waiting-text-div'));
      expect(div).toBeNull();
    });

    it('should render the waiting div with the message when waiting is true', () => {
      component.waitingTextLogic.waiting = true;
      component.waitingTextLogic.message = 'Loading...';
      fixture.detectChanges();
      const span = fixture.debugElement.query(By.css('.waiting-text'));
      expect(span).not.toBeNull();
      expect(span.nativeElement.textContent).toBe('Loading...');
    });
  });

});
