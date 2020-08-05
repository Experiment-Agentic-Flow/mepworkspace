/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface MessageHandler {
    sendRequest(message: string): string;
}
