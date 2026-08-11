import { Component, input, Input, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  of,
  Subject,
  switchMap,
  take,
  takeUntil,
  timer,
} from 'rxjs';
import { DirectLineStatus } from '../../enum/direct-line-status.enum';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';

declare global {
  interface Window {
    WebChat: any;
  }
}

@Component({
  selector: 'mep-chat-bot',
  templateUrl: './chat-bot.component.html',
  styleUrls: ['./chat-bot.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ChatBotComponent implements OnInit, OnDestroy {
  @Input() agentName: string = null;
  @Input() botAvatarImage: string = null;
  @Input() userAvatarImage: string = null;
  applicationName = input<string>('');

  private readonly unsubscribe$ = new Subject<void>();
  private readonly panelBusy$ = new BehaviorSubject<boolean>(false);
  readonly isSpinnerVisible$ = this.panelBusy$.pipe(
    distinctUntilChanged(),
    switchMap((isBusy) => (isBusy ? timer(1000).pipe(map(() => true)) : of(false)))
  );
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
    bubbleBackground: 'linear-gradient(90deg, #dcedf9 0%, #dcedf9 100%)',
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
    suggestedActionWidth: '100%',
    sendBoxBackground: 'white',
    sendBoxTextColor: '#464B52',
    rootHeight: '92vh',
  };
  private directLine = undefined;

  readonly translationBaseSelector = 'chatBot';

  constructor(
    private chatBotApi: ChatBotApi,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setPanelBusy(true);
    const agentName = this.agentName || this.chatBotApi.agentName;

    this.chatBotApi.initializeSession(agentName);

    this.chatBotApi.isInitializeSessionFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: () => {
        this.handleError();
      },
    });

    combineLatest([this.chatBotApi.userEmail$, this.chatBotApi.userName$, this.chatBotApi.sessionResponse$])
      .pipe(
        filter(([email, name, sessionResponse]) => !!email && !!name && !!sessionResponse),
        take(1),
        takeUntil(this.unsubscribe$)
      )
      .subscribe({
        next: ([email, name, sessionResponse]) => this.createDirectLine(email, name, sessionResponse),
        error: (err) => {
          console.error('Error initializing chat panel:', err);
          this.handleError();
        },
      });
  }

  private createDirectLine(email: string, name: string, sessionResponse: any): void {
    this.directLine = window.WebChat.createDirectLine({ token: sessionResponse.token });

    this.directLine.connectionStatus$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: (status: number) => this.handleConnectionStatus(status, this.directLine, email, name),
      error: (err) => {
        console.error('DirectLine connection error:', err);
        this.handleError();
      },
    });

    this.renderWebChat(this.directLine);
  }

  private handleConnectionStatus(status: number, directLine: any, email: string, name: string): void {
    if (status === DirectLineStatus.Online) {
      directLine
        .postActivity({
          type: 'event',
          name: 'startConversation',
          locale: 'en',
          localTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          value: { userName: name, email: email, product: this.applicationName() },
        })
        .subscribe({
          next: () => {
            this.chatBotApi.sessionStarted();
            this.setPanelBusy(false);
          },
          error: (err) => {
            console.error('Error posting startConversation event:', err);
            this.handleError();
          },
        });
    }
  }

  private renderWebChat(directLine: any): void {
    const webChatContainer = document.getElementById('webchat');

    if (!webChatContainer) {
      console.warn('WebChat container not found');
      this.setPanelBusy(false);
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

  private handleError(): void {
    this.setPanelBusy(false);
    this.chatBotApi.closeChatBot();

    const errorMessage = this.translocoService.translate(`${this.translationBaseSelector}.errorMessage`);
    this.toastService.error(errorMessage);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
    this.panelBusy$.complete();
  }

  private setPanelBusy(isBusy: boolean): void {
    this.panelBusy$.next(isBusy);
  }
}
