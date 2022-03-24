/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { Component, ElementRef, HostBinding, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs';
import { ConversationViewModel } from '../models/conversation-view-model';
import { MessageViewModel } from '../models/message-view-model';
import { MessageService } from '../services/message.service';
import { StateService } from '../services/state.service';

@Component({
  selector: 'app-messages-component',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.scss'],
})

// TODO: remove this file from codeCoverageExclude in angular.json when real component is implemented
export class MessagesComponent implements OnInit {
  @HostBinding('class') class = 'modus-content-rows';

  public items: Observable<ConversationViewModel[]> = null;
  public messages: MessageViewModel[] = [];
  public selectedItem: ConversationViewModel = null;

  public get showSelectedItem(): boolean {
    return this.selectedItem && this.selectedItem.label.length > 0;
  }

  constructor(private stateService: StateService, private messageService: MessageService) {}

  ngOnInit(): void {
    this.items = this.stateService.conversations$;
  }

  public selectItem(item: any): void {
    this.selectedItem = item;
    this.stateService.updateConversationReadStatus(this.selectedItem.conversationId);
    this.messages = this.messageService
      .getMessages(this.selectedItem)
      .sort((a, b) => (a.sentDate > b.sentDate ? 1 : -1));
  }

  public hideSelected() {
    this.selectedItem = null;
  }
}
