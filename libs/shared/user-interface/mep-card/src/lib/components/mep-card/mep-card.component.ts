import { Component, ContentChild, Input, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-card',
  templateUrl: './mep-card.component.html',
  styleUrls: ['./mep-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MepCardComponent {
  @Input() isHeaderHidden: boolean;
  @Input() isFooterHidden: boolean;
  @Input() showBorders: boolean;
  @Input() navOnClick: boolean;
  @Input() route: string;

  @ContentChild('headerTemplate') public headerTemplate: TemplateRef<any>;
  @ContentChild('bodyTemplate') public bodyTemplate: TemplateRef<any>;
  @ContentChild('footerTemplate') public footerTemplate: TemplateRef<any>;

  constructor(private router: Router) {}

  openCard() {
    if (this.navOnClick && this.route) {
      this.router.navigateByUrl(this.route);
    }
  }
}
