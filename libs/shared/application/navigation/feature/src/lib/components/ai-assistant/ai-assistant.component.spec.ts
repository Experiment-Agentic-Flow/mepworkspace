import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { AiAssistantComponent } from './ai-assistant.component';
import { AiAssistantResizeService } from '../../services/ai-assistant-resize.service';
import { IResizeEvent } from '@hcworkspace/shared/application/navigation/model';

describe('AiAssistantComponent', () => {
  let component: AiAssistantComponent;
  let fixture: ComponentFixture<AiAssistantComponent>;
  let resizeService: AiAssistantResizeService;

  beforeEach(async () => {
    // Clear localStorage before each test
    localStorage.removeItem('ai-assistant-size');

    await TestBed.configureTestingModule({
      imports: [AiAssistantComponent, SharedMepChatBotFeatureModule],
      providers: [provideZoneChangeDetection(), AiAssistantResizeService],
    }).compileComponents();

    fixture = TestBed.createComponent(AiAssistantComponent);
    component = fixture.componentInstance;
    resizeService = TestBed.inject(AiAssistantResizeService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem('ai-assistant-size');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default visible as false', () => {
    expect(component.visible()).toBe(false);
  });

  it('should emit canDestroyPopup when closePopUp is called', () => {
    jest.spyOn(component.canDestroyPopup, 'emit');
    component.closePopUp();
    expect(component.canDestroyPopup.emit).toHaveBeenCalled();
  });

  describe('Resize functionality', () => {
    it('should have default panel size on first load', () => {
      const size = component.panelSize();
      expect(size.width).toBe(350);
      expect(size.height).toBe(Math.floor(window.innerHeight / 2));
    });

    it('should have min/max constraints', () => {
      expect(component.minWidth).toBe(350);
      expect(component.minHeight).toBe(300);
      expect(component.maxWidthPercent).toBe(0.8);
      expect(component.maxHeightPercent).toBe(0.93);
    });

    it('should calculate max dimensions based on viewport', () => {
      expect(component.maxWidth()).toBe(window.innerWidth * 0.8);
      expect(component.maxHeight()).toBe(window.innerHeight * 0.93);
    });

    it('should update panel size and persist on resize stop', () => {
      const newSize = { width: 500, height: 600 };
      const event = { size: newSize } as IResizeEvent;

      component.onResizeStop(event);

      expect(component.panelSize()).toEqual(newSize);
      expect(localStorage.getItem('ai-assistant-size')).toBe(JSON.stringify(newSize));
    });

    it('should restore persisted size from localStorage', () => {
      const persistedSize = { width: 450, height: 550 };
      localStorage.setItem('ai-assistant-size', JSON.stringify(persistedSize));

      const storedSize = resizeService.getStoredSize();
      expect(storedSize).toEqual(persistedSize);
    });
  });
});
