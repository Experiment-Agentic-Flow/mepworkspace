export interface IGainsightUser{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    signUpDate: number;
    plan: string;
}

export class GainsightUser implements IGainsightUser {
    id: string;    
    email: string;
    firstName: string;
    lastName: string;
    signUpDate: number;
    plan: string;
}

export interface IGainsightAccount{
    id: string;
    name: string;
    Program: string;
}

export class GainsightAccount implements IGainsightAccount {
    id: string;    
    name: string;
    Program: string;
}
