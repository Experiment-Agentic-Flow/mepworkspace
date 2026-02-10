import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, filter, takeUntil } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Embeds the Civil 3D Viewer from the remote Vite dev-server via an iframe.
 * If the remote is unreachable a fallback message is shown instead.
 *
 * PostMessage protocol (matches civil-3d-viewer App.tsx):
 *   iframe → parent:  { type: 'civil3d:ready' }       – ready to receive auth
 *   iframe → parent:  { type: 'civil3d:auth_fail' }   – token needs refresh
 *   parent → iframe:  { type: 'civil3d:auth', authToken, projectId?, accountId? }
 */
@Component({
  selector: 'app-civil-3d-viewer-wrapper',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (state() === 'loading') {
      <div class="status-container">
        <p class="message">Loading Civil 3D Viewer...</p>
      </div>
    }
    @if (state() === 'error') {
      <div class="status-container">
        <p class="message">Civil 3D Viewer is unavailable.</p>
        <p class="hint">The remote at {{ remoteUrl }} could not be reached.</p>
        <p class="hint">You can use the 3D Viewer instead.</p>
        <a routerLink="/viewer-3d" class="link">Use 3D Viewer</a>
      </div>
    }
    @if (state() === 'ready') {
      <iframe
        #viewerIframe
        [src]="safeSrc"
        class="viewer-iframe"
        frameborder="0"
        allow="fullscreen"
      ></iframe>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
      .status-container {
        padding: 2rem;
        text-align: center;
      }
      .message {
        font-weight: 600;
        margin-bottom: 0.5rem;
      }
      .hint {
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
        margin-bottom: 1rem;
      }
      .link {
        color: var(--modus-wc-color-primary, #0063a3);
        text-decoration: underline;
      }
      .link:hover {
        text-decoration: none;
      }
      .viewer-iframe {
        width: 100%;
        height: 100%;
        border: none;
      }
    `,
  ],
})
export class Civil3dViewerFallbackComponent implements OnInit, OnDestroy {
  @ViewChild('viewerIframe', { static: false })
  iframeRef!: ElementRef<HTMLIFrameElement>;

  readonly remoteUrl = environment.civil3dViewerRemoteUrl ?? 'http://localhost:4201';
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  safeSrc: SafeResourceUrl | null = null;

  private destroy$ = new Subject<void>();
  private currentToken: string | undefined;
  private messageHandler = this.handleMessage.bind(this);

  constructor(
    private sanitizer: DomSanitizer,
    private authFacade: MepAuthenticateFacade
  ) {}

  async ngOnInit(): Promise<void> {
    // Subscribe to token changes so we can forward them to the iframe
    this.authFacade.token$
      .pipe(
        filter((token): token is string => !!token),
        takeUntil(this.destroy$)
      )
      .subscribe((token) => {
        this.currentToken = token;
        // If the iframe is already ready, push the updated token immediately
        this.sendAuthToIframe();
      });

    try {
      // Probe the remote to verify it's alive
      await fetch(this.remoteUrl, {
        method: 'HEAD',
        mode: 'no-cors',
        signal: AbortSignal.timeout(4000),
      });
      // mode: 'no-cors' always returns opaque response (status 0) on success.
      // If the fetch itself doesn't throw, the server is reachable.
      // bypassSecurityTrustResourceUrl is required for iframe src binding.
      // The URL comes from the environment config, not user input.
      this.safeSrc = this.sanitizer.bypassSecurityTrustResourceUrl(this.remoteUrl);
      this.state.set('ready');

      // Listen for postMessage from the iframe
      window.addEventListener('message', this.messageHandler);
    } catch (err) {
      console.error('[Civil3DViewer] Remote unreachable:', err);
      this.state.set('error');
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    window.removeEventListener('message', this.messageHandler);
  }

  /** Handle postMessage events from the civil-3d-viewer iframe. */
  private handleMessage(event: MessageEvent): void {
    // Only accept messages from the expected origin
    if (!this.remoteUrl.startsWith(event.origin)) return;

    const data = event.data;
    if (!data || typeof data !== 'object' || !data.type) return;

    switch (data.type) {
      case 'civil3d:ready':
        // Iframe signaled it's ready — send current auth
        console.info('[Civil3DViewer] Iframe ready, sending auth token.');
        this.sendAuthToIframe();
        break;

      case 'civil3d:auth_fail':
        // The viewer's token expired — re-send the current host token.
        // The host's automatic token refresh (in MepAuthenticateEffects) keeps
        // the token fresh. Any new token will also be forwarded via the token$ subscription.
        console.info('[Civil3DViewer] Token refresh requested by iframe, re-sending current token.');
        this.sendAuthToIframe();
        break;
    }
  }

  /** Send the current auth token to the iframe via postMessage. */
  private sendAuthToIframe(): void {
    if (!this.currentToken || !this.iframeRef?.nativeElement?.contentWindow) {
      return;
    }
    this.iframeRef.nativeElement.contentWindow.postMessage(
      {
        type: 'civil3d:auth',
        authToken: this.currentToken,
      },
      this.remoteUrl
    );
  }
}
