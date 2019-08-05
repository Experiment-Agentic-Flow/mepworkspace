import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';

export const logInNeeded = 'Log in needed';
export const noInternet = 'No internet';
export const serverError = 'Server error';
export const webAddressNotFound = 'Web address not found';
export const generalError = 'General error';

//translation keys are needed in categoriesMap
export const incomingDiameterTranslateKey = 'incomingDiameter';
export const outgoingDiameterTranslateKey = 'outgoingDiameter';
export const diameterTranslateKey = 'diameter';
export const typeTranslateKey = 'type';
export const branchTranslateKey = 'branchDiameter';
export const secondBranchTranslateKey = 'secondBranchDiameter';
export const pressureStageTranslateKey = 'pressureStage';
export const readId = 'id';
export const readAttributeSets = 'attributeSets';
export const readCatalogArticle = 'catalogArticle';
export const readData = 'data';

export const categories: Map<string, Property[]> = new Map([
  [
    'Bend',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'Connection',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'Coupling',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'Doubletee',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      },
      {
        propertyName: 'Diameter3Description',
        translationKey: branchTranslateKey,
        sortingPropertyName: 'Diameter3'
      },
      {
        propertyName: 'Diameter4Description',
        translationKey: secondBranchTranslateKey,
        sortingPropertyName: 'Diameter4'
      }
    ]
  ],
  [
    'Endpiece',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: diameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      }
    ]
  ],
  [
    'Reducer',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'Saddleroundround',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: diameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: branchTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'Tee',
    [
      { propertyName: 'Type', translationKey: typeTranslateKey },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      },
      {
        propertyName: 'Diameter3Description',
        translationKey: branchTranslateKey,
        sortingPropertyName: 'Diameter3'
      }
    ]
  ]
]);

export const disciplines: FilterItem[] = [
  {
    id: 'Piping',
    name: 'Piping'
  }
];
