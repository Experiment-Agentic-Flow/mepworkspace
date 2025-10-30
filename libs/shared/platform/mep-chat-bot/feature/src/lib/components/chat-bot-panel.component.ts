import { Component, Input, OnDestroy } from "@angular/core";
import { combineLatest, filter, Observable, of, Subject, Subscription, take, takeUntil } from "rxjs";
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepChatBotFacade } from "@hcworkspace/shared-platform-mep-chat-bot-data-access";
import { CmsAuthService } from "libs/shared/platform/mep-chat-bot/data-access/src/lib/services/cms-auth.service";
import { DirectLineStatus } from "../enum/direct-line-status.enum";
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';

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
  @Input() panelTitle: string = null;
  @Input() botAvatarImage: string = null;
  @Input() userAvatarImage: string = null;
  
  private readonly unsubscribe$ = new Subject<void>();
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
    botAvatarImage: this.botAvatarImage ?? '/assets/mep-chat-bot/bot-avatar.svg',
    botAvatarInitials: '',
    userAvatarImage: this.userAvatarImage ?? '/assets/mep-chat-bot/user-avatar.svg',
    userAvatarInitials: '',
    bubbleBackground:'linear-gradient(90deg, #dcedf9 0%, #dcedf9 100%)',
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
    rootHeight: '92vh'
  };
  private directLine: any;
  private combineLatestSubscription?: Subscription;

  readonly translationBaseSelector = 'chatBot';

  isPanelOpen: boolean = false;
  isPanelBusy$: Observable<boolean>;

  constructor(
    private toastService: MepToastService,
    private cmsAuthService: CmsAuthService,
    private mepChatBotFacade: MepChatBotFacade,
    private translocoService: TranslocoService,
    private mepAuthenticationFacade: MepAuthenticateFacade 
  ) {}

  onPanelCloseClicked() {
    this.isPanelOpen = false;

    this.directLine = undefined;
    this.combineLatestSubscription?.unsubscribe();
  }

  openPanel() {
    this.isPanelOpen = true;
    this.setPanelBusy(true);

    this.mepChatBotFacade.initializeSession(this.cmsAuthService.applicationName);

    this.mepChatBotFacade.isInitializeSessionFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: () => { 
        this.handleError();
      }
    });

    this.combineLatestSubscription = combineLatest([
      this.mepAuthenticationFacade.userEmail$,
      this.mepAuthenticationFacade.userName$,
      this.mepChatBotFacade.sessionResponse$
    ]).pipe(
      filter(([email, name, sessionResponse]) => !!email && !!name && !!sessionResponse)
    ).subscribe({
      next: ([email, name, sessionResponse]) => this.createDirectLine(email, name, sessionResponse),
      error: (err) => {
        console.error('Error initializing chat panel:', err);
        this.handleError();
      }
    });
  }

  private createDirectLine(email: string, name: string, sessionResponse: any): void {
      this.directLine = window.WebChat.createDirectLine({ token: sessionResponse.token });

      this.directLine.connectionStatus$
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (status: number) => this.handleConnectionStatus(status, this.directLine, email, name),
          error: (err) => {
            console.error('DirectLine connection error:', err);
            this.handleError();
          }
        });

      this.renderWebChat(this.directLine);
  }

  private handleConnectionStatus(status: number, directLine: any, email: string, name: string): void {
    if (status === DirectLineStatus.Online) {
      directLine.postActivity({
        type: 'event',
        name: 'startConversation',
        locale: 'en',
        localTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        value: { userName: name, email: email }
      })
      .subscribe({
        next: () => this.setPanelBusy(false),
        error: (err) => {
          console.error('Error posting startConversation event:', err);
          this.handleError();
        }
      });
    }
  }

  private renderWebChat(directLine: any): void {
    const webChatContainer = document.getElementById('webchat');

    if (!webChatContainer) {
      console.warn('WebChat container not found');
      return;
    }

    window.WebChat.renderWebChat(
      {
        directLine,
        styleOptions: this.agentStyle,
      },
      webChatContainer
    );
  }

  private setPanelBusy(isBusy: boolean): void {
    this.isPanelBusy$ = of(isBusy);
  }

  private handleError(): void { 
    this.setPanelBusy(false);
    this.isPanelOpen = false; 

    const errorMessage = this.translocoService.translate(`${this.translationBaseSelector}.errorMessage`);
    this.toastService.error(errorMessage);
  }


  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}