import { Component, CUSTOM_ELEMENTS_SCHEMA, input, output } from '@angular/core';
import { ICard } from '@hcworkspace/fabui/shared/data-access';
import { formatDateShortMonth } from '@hcworkspace/fabui/shared/util';
import { ModusWcBadge, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridModule } from 'devextreme-angular';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

/**
 * Card component to display content in a card layout
 */

@Component({
  selector: 'fabui-card',
  standalone: true,
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
  imports: [ModusWcBadge, ModusWcProgress, DxDataGridModule, TranslocoModule],
 providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CardComponent {
  cards = input<ICard[]>([]);
  viewMode = input<string>('');
  showEnhancedCards = input<boolean>(false);
  tableTitle = input<string>('');

  cardClicked = output<ICard>();
  imageLoaded = output<Event>();
  imageError = output<Event>();

  // Format date using browser's locale settings
  formatDate(date: string | Date | null | undefined): string {
    return formatDateShortMonth(date);
  }

  onCardClick(card: ICard): void {
    this.cardClicked.emit(card);
  }

  onImageLoad(event: Event): void {
    this.imageLoaded.emit(event);
  }

  onImageError(event: Event): void {
    this.imageError.emit(event);
  }
}
