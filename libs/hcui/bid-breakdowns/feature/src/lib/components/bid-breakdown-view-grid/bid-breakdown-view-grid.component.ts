import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { BidBreakdownViewGridColumnDefinition } from './configuration/bid-breakdown-view-grid-column-definition';
import { BidBreakdownViewGridConfig } from './configuration/bid-breakdown-view-grid-config';

@Component({
  selector: 'mep-bid-breakdown-view-grid',
  templateUrl: './bid-breakdown-view-grid.component.html',
  styleUrls: ['./bid-breakdown-view-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  providers: [BidBreakdownViewGridConfig, BidBreakdownViewGridColumnDefinition],
})
export class BidBreakdownViewGridComponent implements OnInit, AfterViewInit, OnDestroy {
  data = input<BidBreakdownView[]>([]);

  private readonly gridConfig = inject(BidBreakdownViewGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);
  private readonly elementRef = inject(ElementRef);
  private observer: MutationObserver | null = null;
  private messageElement: Element | null = null;

  gridOptions!: MEPGridOptions;

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.data());
    this.gridOptions.stateStoring.storageKey = `bid-breakdown-view-grid-user-state-${this.authenticateApi.userId()}`;
  }

  ngAfterViewInit(): void {
    this.observer = new MutationObserver(() => {
      const infographic = this.elementRef.nativeElement.querySelector('#noDataInfographic');
      if (infographic) {
        this.observer?.disconnect();
        setTimeout(() => this.addNoDataText(), 100);
      }
    });

    this.observer.observe(this.elementRef.nativeElement, {
      childList: true,
      subtree: true,
    });

    setTimeout(() => {
      if (this.elementRef.nativeElement.querySelector('#noDataInfographic')) {
        this.observer?.disconnect();
        this.addNoDataText();
      }
    }, 200);
  }

  private handleNavigate = (e: any) => {
    this.router.navigate([e.detail]);
  };

  private addNoDataText(): void {
    this.messageElement = document.querySelector('#noDataInfographic .infographic-message');
    if (!this.messageElement || this.messageElement.querySelector('a')) return;

    const t = (key: string) => this.translocoService.translate(`bidBreakdownFeature.bidBreakdownViewGrid.${key}`);
    const createLink = (textKey: string, route: string) =>
      `<a class="link" href="javascript:;" onclick="this.dispatchEvent(new CustomEvent('navigate', {detail: '${route}', bubbles: true}))">${t(textKey)}</a>`;

    const message =
      `${t('noDataMessagePart1')} ${createLink('links.takeoff', '/estimate-takeoff')} ` +
      `${t('noDataMessagePart2')} ${createLink('links.indirectLabor', '/estimate-closeout/labor')}, ` +
      `${createLink('links.rentalEquipment', '/estimate-closeout/rental-equipment')}, ` +
      `${createLink('links.generalExpenses', '/estimate-closeout/general-expenses')}, ` +
      `${createLink('links.subContractors', '/estimate-closeout/sub-contractors')} ` +
      `${t('noDataMessagePart3')} ${createLink('links.quotes', '/estimate-closeout/quotes')}` +
      `${t('noDataMessagePart4')}`;

    this.messageElement.innerHTML = message;
    this.messageElement.addEventListener('navigate', this.handleNavigate);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();

    if (this.messageElement) {
      this.messageElement.removeEventListener('navigate', this.handleNavigate);
      this.messageElement.innerHTML = '';
    }
  }
}
