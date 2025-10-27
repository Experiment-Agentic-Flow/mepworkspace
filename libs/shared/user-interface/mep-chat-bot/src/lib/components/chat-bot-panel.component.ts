import { Component, OnInit } from "@angular/core";
import { Observable } from "rxjs";

@Component({
  selector: 'mep-chat-bot',
  templateUrl: './chat-bot-panel.component.html',
  styleUrls: ['./chat-bot-panel.component.scss'],
  standalone: false
})
export class ChatBotPanelComponent implements OnInit {
  readonly translationBaseSelector = 'chatBot';

  isOpen: boolean = false;
  isPanelBusy$: Observable<boolean>;

  ngOnInit(): void {
    this.isOpen = true;
  }

  onPanelCloseClicked() {
    this.isOpen = false;
  }

  onCancelButtonClicked() {
    this.isOpen = false;
  }
}