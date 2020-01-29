/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface IGainsightUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    signUpDate: number;
}

export class GainsightUser implements IGainsightUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    signUpDate: number;
}
