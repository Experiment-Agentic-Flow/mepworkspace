/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface IGainsightAccount {
    id: string;
    name: string;
    Program: string;
}

export class GainsightAccount implements IGainsightAccount {
    id: string;
    name: string;
    Program: string;
}
