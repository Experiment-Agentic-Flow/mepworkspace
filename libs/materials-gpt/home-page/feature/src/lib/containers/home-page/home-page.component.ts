import { Component, DestroyRef, ElementRef, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ChatUiVariants,
  ContentVariants,
  listenToChatUi,
  ChatUiConfiguration,
  OnBeforeRunConfig,
  CHAT_UI_URLS,
  Environment,
} from '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript';
import { environment } from '../../../../../../../../apps/materials-gpt/src/environments/environment';
import { SidebarComponent } from '@hcworkspace/materials-gpt/shared/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
  standalone: true,
  imports: [SidebarComponent, SharedUserInterfaceMepSpinnerModule],
})
export class HomePageComponent {
  @ViewChild('chatIframe') chatIframe!: ElementRef<HTMLIFrameElement>;
  iframeUrl!: SafeResourceUrl;
  private unsubscribeChatUi: () => void = () => { };
  private accessToken: string = '';
  private customerId: string;

  private defaultAgentId = environment.agentChatFeatures.chatAgentId;
  private rawUrl = CHAT_UI_URLS[environment.agentChatFeatures.chatEnv as Environment];

  loading = true;

  constructor(
    private sanitizer: DomSanitizer,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private destroyRef: DestroyRef
  ) { }

  ngOnInit() {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((sessionToken) => {
      this.accessToken = sessionToken.accessToken;
    });
    this.iframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawUrl);
  }

  provideConfig(): ChatUiConfiguration {
    this.loading = false;
    return {
      environment: environment.agentChatFeatures.chatEnv,
      agentId: this.defaultAgentId,
      uiConfig: {
        contentVariant: ContentVariants.Chat,
        theme: 'light',
        variant: ChatUiVariants.Full,
        chatInput: {
          buttons: [],
          hideModelSelection: true,
        },
				productAgents: [this.defaultAgentId],
      },
      localization: {
        translations: {
          en: {
            chat: {
              input: {
                placeholder: 'Ask me anything about your procurement documents',
              },
            },
          },
        },
      },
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
        this.provideToken.bind(this),
        this.provideContext.bind(this)
      );
    }
  }

  provideContext(): Promise<OnBeforeRunConfig> {
    return Promise.resolve({
      tools: {
        runTime: {
        },
        global: {
        },
      },
      runContext: {
        context: [
          {
            description: 'customerId',
            value: this.customerId ?? ''
          },
        ]
      },
    }
    );
  }

  setContext(customerId: string | undefined): void {
    this.customerId = customerId;
  }

  ngOnDestroy() {
    this.unsubscribeChatUi();
  }
}
