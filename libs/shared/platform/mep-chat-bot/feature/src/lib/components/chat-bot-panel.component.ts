import { Component, OnDestroy } from "@angular/core";
import { combineLatest, Observable, of, Subject, takeUntil } from "rxjs";
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

declare global {
  interface Window {
    WebChat: any;
  }
}

@Component({
  selector: 'mep-chat-bot',
  templateUrl: './chat-bot-panel.component.html',
  styleUrls: ['./chat-bot-panel.component.scss'],
  standalone: false
})
export class ChatBotPanelComponent implements OnDestroy {
  private readonly agentStyle = {
    hideUploadButton: true,
    accent: '#00809d',
    backgroundColor: 'white',
    primaryFont: 'Open Sans',
    paddingWide: 12,
    paddingRegular: 5,
    fontSizeSmall: 0,
    avatarSize: 24,
    botAvatarBackgroundColor: '#FFFFFF',
    botAvatarImage: '/assets/images/bot-avatar.svg',
    botAvatarInitials: '',
    userAvatarImage: '/assets/images/user-avatar.svg',
    userAvatarInitials: '',
    bubbleBackground:'linear-gradient(90deg, rgba(0, 99, 163, 0.2) 0%, rgba(252, 43, 250, 0.2) 100%)',
    bubbleNubOffset: 'bottom',
    bubbleBorderRadius: '8px',
    bubbleFromUserBackground: 'var(--modeColor-modeContent-level1, #F1F1F6)',
    bubbleFromUserNubOffset: 'bottom',
    bubbleFromUserBorderRadius: '8px',
    suggestedActionBackgroundColor: 'white',
    suggestedActionBorderRadius: '8px',
    suggestedActionBorderWidth: 1,
    suggestedActionLayout: 'stacked',
    suggestedActionHeight: 'fit-content',
    suggestedActionWidth: '240px',
    sendBoxBackground: 'white',
    sendBoxTextColor: '#464B52', 
  };
  readonly translationBaseSelector = 'chatBot';
  private readonly unsubscribe$ = new Subject<void>();

  isPanelOpen: boolean = false;
  isPanelBusy$: Observable<boolean>;
  userEmail: string | null = null;
  userName: string | null = null;

  constructor(private mepAuthenticationFacade: MepAuthenticateFacade) {}

  openPanel() {
    this.isPanelOpen = true;
    this.isPanelBusy$ = of(true)

    combineLatest([
      this.mepAuthenticationFacade.userEmail$,
      this.mepAuthenticationFacade.userName$
    ]).pipe(takeUntil(this.unsubscribe$)).subscribe(async ([email, name]) => {
      this.userEmail = email;
      this.userName = name;

      let token = await this.getDirectLineToken();
      let directLine = window.WebChat.createDirectLine({ token });

      directLine.connectionStatus$.subscribe({
        next: (value: number) => {
          if (value === 2) { // 2 means 'Online'
            directLine.postActivity({
              type: 'event',
              name: 'startConversation',
              locale: 'en',
              localTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              value: {
                userName: this.userName,
                email: this.userEmail
              }
            }).subscribe((_) => { 
              this.isPanelBusy$ = of(false);
            });
          }
        }
      }, (error) => {
        console.error(error);
        this.isPanelBusy$ = of(false);
      }); 

      window.WebChat.renderWebChat(
        {
          directLine: directLine,
          styleOptions: this.agentStyle,
        },
        document.getElementById('webchat')
      );
    });
  }

  onPanelCloseClicked() {
    this.isPanelOpen = false;
  }

  onCancelButtonClicked() {
    this.isPanelOpen = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private async getDirectLineToken(): Promise<string> {
    //this is not ok, the token endpoint should be called from a backend service to avoid exposing secrets
    const url = 'https://b7b898cfacefea37b21f008562aa91.1a.environment.api.powerplatform.com/powervirtualagents/botsbyschema/crf0d_cmsLiveCountAssistantAgent/directline/token?api-version=2022-03-01-preview';

    const response = await fetch(url);
    const data = await response.json();
    return data.token;  
  }
}