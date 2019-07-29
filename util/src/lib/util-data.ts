import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';

export const logInNeeded = 'Log in needed';
export const noInternet = 'No internet';
export const serverError = 'Server error';
export const webAddressNotFound = 'Web address not found';
export const generalError = 'General error';

export const categories: Map<string, Property[]> = new Map([
  [
    'Bend',
    [
      { propertyName: 'Type' },
      {
        propertyName: 'Diameter1Description',
        sortingPropertyName: 'Diameter1'
      },
      { propertyName: 'Diameter2Description', sortingPropertyName: 'Diameter2' }
    ]
  ],
  [
    'Flowpath',
    [
      { propertyName: 'Type' },
      { propertyName: 'Diameter1Description', sortingPropertyName: 'Diameter1' }
    ]
  ],
  [
    'Coupling',
    [
      { propertyName: 'Type' },
      {
        propertyName: 'Diameter1Description',
        sortingPropertyName: 'Diameter1'
      },
      { propertyName: 'Diameter2Description', sortingPropertyName: 'Diameter2' }
    ]
  ],
  [
    'Endpiece',
    [
      { propertyName: 'Type' },
      { propertyName: 'Diameter1Description', sortingPropertyName: 'Diameter1' }
    ]
  ]
]);

export const disciplines: FilterItem[] = [
  {
    id: 'Piping',
    name: 'Piping'
  }
];
