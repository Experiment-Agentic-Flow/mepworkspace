import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';


export const logInNeeded = "Log in needed";
export const noInternet = "No internet";
export const serverError = "Server error";
export const webAddressNotFound = "Web address not found";
export const generalError = "General error";

export class Property {
    propertyName: string;
}

export const categories: Map<string, Property[]> = new Map([
    [
        'Bend',
        [
            { propertyName: 'Type' },
            { propertyName: 'Diameter1Description' },
            { propertyName: 'Diameter2Description' }
        ]
    ],
    [
        'Flowpath',
        [{ propertyName: 'Type' }, { propertyName: 'Diameter1Description' }]
    ],
    [
        'Coupling',
        [
            { propertyName: 'Type' },
            { propertyName: 'Diameter1Description' },
            { propertyName: 'Diameter2Description' }
        ]
    ],
    [
        'Endpiece',
        [{ propertyName: 'Type' }, { propertyName: 'Diameter1Description' }]
    ]
]);

export const disciplines: FilterItem[] = [
    {
        id: 'PIPING',
        name: 'Piping'
    }
];

