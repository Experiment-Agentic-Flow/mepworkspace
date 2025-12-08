import{  Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { ICard } from "@hcworkspace/fabui/shared/data-access";
import { ModusWcBadge, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridModule, DevExtremeModule } from "devextreme-angular";


/**
 * Card component to display content in a card layout
 */

@Component({
  selector: "fabui-card",
  standalone: true,
  templateUrl: "./card.component.html",
  styleUrls: ["./card.component.scss"],
  imports: [
    ModusWcBadge,
    ModusWcProgress,
    DxDataGridModule,
    DevExtremeModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CardComponent {

  cards = input<ICard[]>([]);
  viewMode = input<string>("");
  showEnhancedCards = input<boolean>(false);
  tableTitle = input<string>("");

  onCardClick(card: ICard): void {
    if (card.onCardClick) {
      card.onCardClick();
    }
  }
}
