import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AiAssistantFacade } from '@hcworkspace/fabui/ai-assistant/data-access';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AiAssistantButtonComponent } from './ai-assistant-button.component';

describe('AiAssistantButtonComponent', () => {
  let fixture: ComponentFixture<AiAssistantButtonComponent>;
  let component: AiAssistantButtonComponent;
  let isPanelOpen: ReturnType<typeof signal<boolean>>;
  let facade: { isPanelOpen: typeof isPanelOpen; openPanel: jest.Mock; closePanel: jest.Mock };

  beforeEach(async () => {
    jest.resetAllMocks();

    isPanelOpen = signal(false);
    facade = {
      isPanelOpen,
      openPanel: jest.fn(),
      closePanel: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [AiAssistantButtonComponent],
      providers: [{ provide: AiAssistantFacade, useValue: facade }],
    }).compileComponents();

    fixture = TestBed.createComponent(AiAssistantButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create when facade is provided', () => {
    expect(component).toBeTruthy();
  });

  it('should render inactive button when panel is closed', () => {
    const button = fixture.debugElement.query(By.css('button.ai-toggle-btn'));

    expect(button.nativeElement.classList.contains('active')).toBe(false);
    expect(button.attributes['aria-pressed']).toBe('false');
  });

  it('should render active button when panel is open', () => {
    isPanelOpen.set(true);
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button.ai-toggle-btn'));

    expect(button.nativeElement.classList.contains('active')).toBe(true);
    expect(button.attributes['aria-pressed']).toBe('true');
  });

  it('should open panel when toggle is clicked while panel is closed', () => {
    const button = fixture.debugElement.query(By.css('button.ai-toggle-btn'));

    button.triggerEventHandler('click', null);

    expect(facade.openPanel).toHaveBeenCalledTimes(1);
    expect(facade.closePanel).not.toHaveBeenCalled();
  });

  it('should close panel when toggle is clicked while panel is open', () => {
    isPanelOpen.set(true);
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button.ai-toggle-btn'));
    button.triggerEventHandler('click', null);

    expect(facade.closePanel).toHaveBeenCalledTimes(1);
    expect(facade.openPanel).not.toHaveBeenCalled();
  });
});
