import {
  Component,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  CHAT_UI_URLS,
  ChatUiConfiguration,
  ChatUiVariants,
  ContentVariants,
  listenToChatUi,
} from '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript';
import { firstValueFrom, filter } from 'rxjs';
import { AiAssistantFacade, AiToolBridgeService } from '@hcworkspace/fabui/ai-assistant/data-access';
import { AiAssistantConfig } from '@hcworkspace/fabui/ai-assistant/model';
import { CommonModule } from '@angular/common';

/**
 * AI Assistant Panel component.
 *
 * Embeds the Trimble Agentic Chat UI inside an iframe and wires the
 * listenToChatUi SDK call to:
 *  - supply the TID bearer token (from MepAuthenticateFacade.token$)
 *  - register the UI-side tools (from AiToolBridgeService)
 *  - inject per-run routing context
 */
@Component({
  selector: 'fabui-ai-assistant-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ai-assistant-panel.component.html',
  styleUrl: './ai-assistant-panel.component.scss',
})
export class AiAssistantPanelComponent implements OnDestroy {
  @ViewChild('chatIframe')
  set chatIframeRef(ref: ElementRef<HTMLIFrameElement> | undefined) {
    this.iframeElement = ref?.nativeElement;
    this.initializeListenerIfReady();
  }

  readonly facade = inject(AiAssistantFacade);
  private readonly config = inject(AiAssistantConfig);
  private readonly authFacade = inject(MepAuthenticateFacade);
  private readonly toolBridge = inject(AiToolBridgeService);
  private readonly sanitizer = inject(DomSanitizer);

  private iframeElement?: HTMLIFrameElement;
  private boundIframe?: HTMLIFrameElement;
  private cleanupListener?: () => void;

  readonly chatUiSrc: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
    CHAT_UI_URLS[this.config.chatUiEnvironment]
  );

  get targetOrigin(): string {
    return CHAT_UI_URLS[this.config.chatUiEnvironment];
  }

  constructor() {
    effect(() => {
      const isOpen = this.facade.isPanelOpen();

      if (!isOpen) {
        this.disposeListener();
        return;
      }

      this.initializeListenerIfReady();
    });
  }

  private initializeListenerIfReady(): void {
    if (!this.facade.isPanelOpen() || !this.iframeElement) {
      return;
    }

    if (this.boundIframe === this.iframeElement && this.cleanupListener) {
      return;
    }

    this.disposeListener();

    const chatUiConfig: ChatUiConfiguration = {
      environment: this.config.chatUiEnvironment,
      agentId: this.config.agentId,
      uiConfig: {
        variant: ChatUiVariants.Full,
        theme: 'light',
        contentVariant: ContentVariants.Chat,
        chatInput: {
          buttons: [],
          hideModelSelection: false,
        },
      },
      localization: {
        locale: 'en-US',
      },
    };

    try {
      this.cleanupListener = listenToChatUi(
        this.iframeElement,
        this.targetOrigin,
        // Config provider — called by the iframe when it mounts
        () => chatUiConfig,
        // Token provider — supplies the current TID JWT
        () =>
          firstValueFrom(
            this.authFacade.token$.pipe(filter((t): t is string => !!t))
          ),
        // onBeforeRun — register local tools + route context before each run
        async (_agentId) => ({
          tools: this.config.enableLocalUiTools
            ? this.toolBridge.buildLocalTools()
            : this.toolBridge.buildEmptyTools(),
          runContext: this.toolBridge.buildRunContext() as any,
        }),
        // onUnauthorized — nothing to do, the HTTP interceptor handles re-auth
        async () => undefined
      );
      this.boundIframe = this.iframeElement;
    } catch (error) {
      console.error('[AiAssistantPanel] Failed to initialize chat UI listener', error);
    }
  }

  private disposeListener(): void {
    this.cleanupListener?.();
    this.cleanupListener = undefined;
    this.boundIframe = undefined;
  }

  ngOnDestroy(): void {
    this.disposeListener();
  }
}
