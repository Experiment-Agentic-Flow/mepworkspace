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

import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { ConversationViewModel } from '../models/conversation-view-model';
import { MessageViewModel } from '../models/message-view-model';
import { RandomService } from './random.service';

@Injectable({
  providedIn: 'root',
})

// TODO: remove this file from codeCoverageExclude in angular.json when real service is implemented
export class MessageService {
  constructor(private randomService: RandomService) {}

  public getConversations(): ConversationViewModel[] {
    const result = new Array<ConversationViewModel>();

    for (let i = 0; i < 36; i++) {
      result.push({
        label: this.randomService.getRandomFullName(),
        displaySentDate: moment().subtract(i, 'days').calendar(),
        displayStatus: 1,
        isRead: false,
        sentDate: moment().subtract(i, 'days').toISOString(),
        conversationId: i,
      } as ConversationViewModel);
    }

    return result;
  }

  public getMessages(conversation: ConversationViewModel): MessageViewModel[] {
    const result = new Array<MessageViewModel>();

    let fromMe = false;

    for (let i = 0; i < 25; i++) {
      result.push({
        conversationId: conversation.conversationId,
        displaySentDate: moment().subtract(i, 'hours').calendar(),
        displayStatus: 1,
        isRead: false,
        message: this.randomService.getRandomPhrase(),
        messageId: i,
        sentDate: moment().subtract(i, 'hours').toISOString(),
        fromMe,
      } as MessageViewModel);

      fromMe = !fromMe;
    }

    return result;
  }
}
