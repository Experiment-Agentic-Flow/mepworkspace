import { Component, ElementRef, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ChatUiVariants,
  ContentVariants,
  listenToChatUi,
  ChatUiConfiguration,
} from '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
  standalone: false,
})
export class HomePageComponent {
  @ViewChild('chatIframe') chatIframe!: ElementRef<HTMLIFrameElement>;
  iframeUrl!: SafeResourceUrl;
  private unsubscribe$ = new Subject<void>();
  private unsubscribeChatUi: () => void = () => {};
  private accessToken: string = '';

  private defaultAgentId = '26b4d671-9151-4a6d-953b-160a379bfb2d';
  private rawUrl = 'https://studio.dev.trimble-ai.com/embedded';

  constructor(
    private sanitizer: DomSanitizer,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  ngOnInit() {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      this.accessToken = sessionToken.accessToken;
    });
    this.iframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawUrl);
  }

  provideConfig(): ChatUiConfiguration {
    return {
      defaultAgentId: this.defaultAgentId,
      initialContentVariant: ContentVariants.Chat,
      theme: 'light',
      variant: ChatUiVariants.Minimal,
      environment: 'development',
      hideModelSelection: true,
    };
  }

  provideToken(): string {
    return this.accessToken;
  }

  async ngAfterViewInit() {
    if (this.chatIframe?.nativeElement) {
      this.unsubscribeChatUi = listenToChatUi(
        this.chatIframe.nativeElement,
        this.rawUrl,
        this.provideConfig.bind(this),
        this.provideToken.bind(this)
      );
    }
  }

  ngOnDestroy() {
    this.unsubscribeChatUi();
    this.unsubscribe$.next();
  }
}
