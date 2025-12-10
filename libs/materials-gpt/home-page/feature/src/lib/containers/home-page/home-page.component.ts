import { Component, DestroyRef, ElementRef, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ChatUiVariants,
  ContentVariants,
  listenToChatUi,
  ChatUiConfiguration,
  updateConfig,
} from '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript';
import { environment } from '../../../../../../../../apps/materials-gpt/src/environments/environment';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '@hcworkspace/materials-gpt/shared/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';

@Component({
  selector: 'mep-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
  standalone: true,
  imports: [CommonModule, SidebarComponent, SharedUserInterfaceMepSpinnerModule],
})
export class HomePageComponent {
  @ViewChild('chatIframe') chatIframe!: ElementRef<HTMLIFrameElement>;
  iframeUrl!: SafeResourceUrl;
  private unsubscribeChatUi: () => void = () => {};
  private accessToken: string = '';
  private documentType: string;
  private selectedThreadId: string | null = null;

  private defaultAgentId = environment.agentChatFeatures.chatAgentId;
  private rawUrl = environment.agentChatFeatures.agenticIframeUrl;

  loading = true;

  constructor(
    private sanitizer: DomSanitizer,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private destroyRef: DestroyRef,
    private sidebarFacade: SidebarFacade
  ) {}

  ngOnInit() {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((sessionToken) => {
      this.accessToken = sessionToken.accessToken;
    });
    this.iframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawUrl);

    this.sidebarFacade.openThread$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      if (id) {
        this.selectedThreadId = id;
      }
      if (this.chatIframe?.nativeElement && id) {
        updateConfig(this.chatIframe.nativeElement, this.rawUrl, this.provideConfig());
      }
    });
  }

  provideConfig(): ChatUiConfiguration {
    this.loading = false;
    return {
      defaultAgentId: this.defaultAgentId,
      initialContentVariant: ContentVariants.Chat,
      theme: 'light',
      variant: ChatUiVariants.Minimal,
      environment: environment.agentChatFeatures.chatEnv,
      hideModelSelection: true,
      translations: {
        en: {
          chat: {
            input: {
              placeholder: 'Ask me anything about your uploaded documents',
            },
          },
        },
      },
      threadId: this.selectedThreadId || undefined,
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
        {},
        this.provideContext.bind(this)
      );
    }
  }

  provideContext(): Promise<{ context: { description: string; value: string }[] }> {
    return Promise.resolve({
      context: [
        {
          description: 'documentType',
          value: DocumentType.AllData,
        },
      ],
    });
  }

  setContext(documentType: string | undefined): void {
    this.documentType = documentType;
  }

  ngOnDestroy() {
    this.unsubscribeChatUi();
  }
}
