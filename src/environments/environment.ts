import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false
};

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

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
