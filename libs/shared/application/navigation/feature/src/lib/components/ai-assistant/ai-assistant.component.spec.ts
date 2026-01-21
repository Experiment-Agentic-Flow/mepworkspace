import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { AiAssistantComponent } from './ai-assistant.component';

describe('AiAssistantComponent', () => {
  let component: AiAssistantComponent;
  let fixture: ComponentFixture<AiAssistantComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiAssistantComponent, SharedMepChatBotFeatureModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AiAssistantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
});
