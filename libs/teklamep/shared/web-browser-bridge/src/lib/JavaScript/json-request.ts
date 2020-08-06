/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface JsonRequest {
    jsonRpc: string;
    method: string;
    params: any;
    id: any;
}
