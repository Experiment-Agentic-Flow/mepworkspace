import { ChatBotApi } from "@hcworkspace/shared-platform-mep-chat-bot-api";
import { provideZoneChangeDetection } from '@angular/core';
import { ChatBotButtonComponent } from "./chat-bot-button.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("ChatBotButtonComponent", () => {
    let component: ChatBotButtonComponent;
    let fixture: ComponentFixture<ChatBotButtonComponent>;

    const chatBotApiStub = { 
        openChatBot: jest.fn()
      } as Partial<ChatBotApi>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [ChatBotButtonComponent],
            providers: [
                { provide: ChatBotApi, useValue: chatBotApiStub },
        provideZoneChangeDetection()
      ]
        }).compileComponents();

        fixture = TestBed.createComponent(ChatBotButtonComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call openChatBot from facade on click', () => {
        const chatBotApi = TestBed.inject(ChatBotApi);
        const openChatBotSpy = jest.spyOn(chatBotApi, 'openChatBot');

        component.onClick();
        
        expect(openChatBotSpy).toHaveBeenCalled();
    });
});