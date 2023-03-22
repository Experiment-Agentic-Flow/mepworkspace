/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Entity, NodeSolution } from '../util/element-model';

export class StateMocks {

  static get directConnectionSolution(): NodeSolution[] {
    return [
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"d6c4d6e2-8472-45e0-b689-a3441e572e96","direction":{"x":-1,"y":0,"z":0},"id":"25269580-5548-4003-a541-7685e624d795","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"},{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":1,"y":0,"z":0},"id":"f5c2024e-4e41-4a03-ac20-55d2c71711f0","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"}],"isMainElement":false,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"532c6e5f-17bc-4482-a08d-68d478c66e26","id":"b4098aec-d2be-4455-bd80-9aa03e74a674","length1":47,"length2":0,"length3":0},{"connections":[{"connectedToId":"25269580-5548-4003-a541-7685e624d795","direction":{"x":-1,"y":0,"z":0},"id":"d6c4d6e2-8472-45e0-b689-a3441e572e96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"},{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":1,"y":0,"z":0},"id":"65777e38-c3d9-4e60-afa8-99f4c9a5cb96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"}],"isMainElement":true,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6b8be2a9-f108-4766-80aa-8910f3ac103e","id":"5da027d9-7d0b-47bc-85aa-3257f477bf78","length1":41.5,"length2":41.5,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: 'Direct Connection',
            category: '',
            trimbleId: '',
            trimbnail: ''
          }
        ]
      }
    ];
  }

  static get solutions(): NodeSolution[] {
    return [
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"d6c4d6e2-8472-45e0-b689-a3441e572e96","direction":{"x":-1,"y":0,"z":0},"id":"25269580-5548-4003-a541-7685e624d795","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"},{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":1,"y":0,"z":0},"id":"f5c2024e-4e41-4a03-ac20-55d2c71711f0","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"}],"isMainElement":false,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"532c6e5f-17bc-4482-a08d-68d478c66e26","id":"b4098aec-d2be-4455-bd80-9aa03e74a674","length1":47,"length2":0,"length3":0},{"connections":[{"connectedToId":"25269580-5548-4003-a541-7685e624d795","direction":{"x":-1,"y":0,"z":0},"id":"d6c4d6e2-8472-45e0-b689-a3441e572e96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"},{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":1,"y":0,"z":0},"id":"65777e38-c3d9-4e60-afa8-99f4c9a5cb96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"}],"isMainElement":true,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6b8be2a9-f108-4766-80aa-8910f3ac103e","id":"5da027d9-7d0b-47bc-85aa-3257f477bf78","length1":41.5,"length2":41.5,"length3":0}]',
        uniqueArticleData: []
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: []
      }
    ];
  }

  static get noSolutions(): NodeSolution[] {
    return [];
  }

  static get solutionsWithArticleData(): NodeSolution[] {
    return [
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"d6c4d6e2-8472-45e0-b689-a3441e572e96","direction":{"x":-1,"y":0,"z":0},"id":"25269580-5548-4003-a541-7685e624d795","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"},{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":1,"y":0,"z":0},"id":"f5c2024e-4e41-4a03-ac20-55d2c71711f0","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"}],"isMainElement":false,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"532c6e5f-17bc-4482-a08d-68d478c66e26","id":"b4098aec-d2be-4455-bd80-9aa03e74a674","length1":47,"length2":0,"length3":0},{"connections":[{"connectedToId":"25269580-5548-4003-a541-7685e624d795","direction":{"x":-1,"y":0,"z":0},"id":"d6c4d6e2-8472-45e0-b689-a3441e572e96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"},{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":1,"y":0,"z":0},"id":"65777e38-c3d9-4e60-afa8-99f4c9a5cb96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"}],"isMainElement":true,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6b8be2a9-f108-4766-80aa-8910f3ac103e","id":"5da027d9-7d0b-47bc-85aa-3257f477bf78","length1":41.5,"length2":41.5,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '25269580-5548-4003-a541-7685e624d795',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      }
    ];
  }

  static get errorValue() {
    return 'error';
  }

  static get storeState() {
    return {
      Error: {
        error: StateMocks.errorValue
      },
      Solutions: {
        selectedSolution: StateMocks.solutions[0],
        solutionsWithDescriptions: StateMocks.solutionsWithArticleData,
        solutions: StateMocks.solutionsWithArticleData,
        showRetrievingSolutionsLoading: false
      }
    };
  }

  static get entitiesWithDiameters(): Entity[] {
    return [{
      id: '25269580-5548-4003-a541-7685e624d795',
      catalogArticleProperties: {
            angle: 90.0,
            internalLength1: 0.0,
            internalLength2: 0.0,
            connectionType2: 15,
            length2: 16.0,
            externalLength2: 19.0,
            outerDiameter2: 0.0,
            outerDiameterLength2: 0.0,
            connectionType1: 15,
            diameter1: 28.0,
            diameter1Description: '28',
            diameter2: 28.0,
            diameter2Description: '28',
            diameter3: 28.0,
            diameter3Description: '28',
            diameter4: 28.0,
            diameter4Description: '28',
            length1: 16.0,
            externalLength1: 19.0,
            outerDiameter1: 0.0,
            outerDiameterLength1: 0.0,
            bodyOuterDiameter: 0.0,
            insulationThickness: 0.0,
            articleProviderName: 'Unspecified',
            productlineName: 'Copper',
            runner: 0,
            source: 0,
            subcategory: 'STANDARD',
            type: 'Elbow, 90°',
            language: 'EN-EN',
            productSeries: '2M short',
            normId: 0
          },
          trimbnail: ''
      }];
  }

  static get entities(): Entity[] {
    return [{
      id: '25269580-5548-4003-a541-7685e624d795',
      catalogArticleProperties: {
            angle: 90.0,
            internalLength1: 0.0,
            internalLength2: 0.0,
            connectionType2: 15,
            length2: 16.0,
            externalLength2: 19.0,
            outerDiameter2: 0.0,
            outerDiameterLength2: 0.0,
            connectionType1: 15,
            diameter1: 28.0,
            diameter1Description: '28',
            diameter2: 28.0,
            diameter2Description: '28',
            length1: 16.0,
            externalLength1: 19.0,
            outerDiameter1: 0.0,
            outerDiameterLength1: 0.0,
            bodyOuterDiameter: 0.0,
            insulationThickness: 0.0,
            articleProviderName: 'Unspecified',
            productlineName: 'Copper',
            runner: 0,
            source: 0,
            subcategory: 'STANDARD',
            type: 'Elbow, 90°',
            language: 'EN-EN',
            productSeries: '2M short',
            normId: 0
          },
          trimbnail: ''
      }];
  }

  static get entitiesWithoutDiameters(): Entity[] {
    return [{
      id: '25269580-5548-4003-a541-7685e624d795',
      catalogArticleProperties: {
            angle: 90.0,
            internalLength1: 0.0,
            internalLength2: 0.0,
            connectionType2: 15,
            length2: 16.0,
            externalLength2: 19.0,
            outerDiameter2: 0.0,
            outerDiameterLength2: 0.0,
            connectionType1: 15,
            length1: 16.0,
            externalLength1: 19.0,
            outerDiameter1: 0.0,
            outerDiameterLength1: 0.0,
            bodyOuterDiameter: 0.0,
            insulationThickness: 0.0,
            articleProviderName: 'Unspecified',
            productlineName: 'Copper',
            runner: 0,
            source: 0,
            subcategory: 'STANDARD',
            type: 'Elbow, 90°',
            language: 'EN-EN',
            productSeries: '2M short',
            normId: 0
          },
          trimbnail: ''
      }];
  }

  static get entitiesWithPressureStage(): Entity[] {
    return [{
      id: '25269580-5548-4003-a541-7685e624d795',
      catalogArticleProperties: {
            boltCount: 4,
            boltDiameter: 18.0,
            internalLength2: 0.0,
            connectionType2: 15,
            length2: 0.0,
            externalLength2: 19.0,
            flangeDiameter: 140.0,
            flangeDiameterOut: 78.0,
            flangeThicknessOut: 2.00,
            flangeWidth: 18.00,
            connectionType1: 9,
            pressureStage: 10,
            length1: 2.0,
            externalLength1: 24.0,
            outerDiameter1: 0.0,
            outerDiameterLength1: 0.0,
            insulationThickness: 0.0,
            articleProviderName: 'Unspecified',
            productlineName: 'Steel',
            runner: 0,
            source: 0,
            subcategory: 'STANDARD',
            type: 'Threaded flange',
            language: 'EN-EN',
            productSeries: 'Threaded flange',
            normId: 0
          },
          trimbnail: ''
      }];
  }

  static get solutionsWithArticleDataNewDescriptionWithDiameters(): NodeSolution[] {
    return [
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"d6c4d6e2-8472-45e0-b689-a3441e572e96","direction":{"x":-1,"y":0,"z":0},"id":"25269580-5548-4003-a541-7685e624d795","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"},{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":1,"y":0,"z":0},"id":"f5c2024e-4e41-4a03-ac20-55d2c71711f0","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"}],"isMainElement":false,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"532c6e5f-17bc-4482-a08d-68d478c66e26","id":"b4098aec-d2be-4455-bd80-9aa03e74a674","length1":47,"length2":0,"length3":0},{"connections":[{"connectedToId":"25269580-5548-4003-a541-7685e624d795","direction":{"x":-1,"y":0,"z":0},"id":"d6c4d6e2-8472-45e0-b689-a3441e572e96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"},{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":1,"y":0,"z":0},"id":"65777e38-c3d9-4e60-afa8-99f4c9a5cb96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"}],"isMainElement":true,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6b8be2a9-f108-4766-80aa-8910f3ac103e","id":"5da027d9-7d0b-47bc-85aa-3257f477bf78","length1":41.5,"length2":41.5,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: 'Unspecified Copper Elbow, 90° 28 28 28 28',
            category: '',
            trimbleId: '25269580-5548-4003-a541-7685e624d795',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      }
    ];
  }
  
  static get solutionsWithArticleDataNewDescriptionWithoutDiameters(): NodeSolution[] {
    return [
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"d6c4d6e2-8472-45e0-b689-a3441e572e96","direction":{"x":-1,"y":0,"z":0},"id":"25269580-5548-4003-a541-7685e624d795","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"},{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":1,"y":0,"z":0},"id":"f5c2024e-4e41-4a03-ac20-55d2c71711f0","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"}],"isMainElement":false,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"532c6e5f-17bc-4482-a08d-68d478c66e26","id":"b4098aec-d2be-4455-bd80-9aa03e74a674","length1":47,"length2":0,"length3":0},{"connections":[{"connectedToId":"25269580-5548-4003-a541-7685e624d795","direction":{"x":-1,"y":0,"z":0},"id":"d6c4d6e2-8472-45e0-b689-a3441e572e96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"},{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":1,"y":0,"z":0},"id":"65777e38-c3d9-4e60-afa8-99f4c9a5cb96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"}],"isMainElement":true,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6b8be2a9-f108-4766-80aa-8910f3ac103e","id":"5da027d9-7d0b-47bc-85aa-3257f477bf78","length1":41.5,"length2":41.5,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: 'Unspecified Copper Elbow, 90° ',
            category: '',
            trimbleId: '25269580-5548-4003-a541-7685e624d795',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      }
    ];
  }

  static get solutionsWithArticleDataNewDescriptionWithPressureStage(): NodeSolution[] {
    return [
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"d6c4d6e2-8472-45e0-b689-a3441e572e96","direction":{"x":-1,"y":0,"z":0},"id":"25269580-5548-4003-a541-7685e624d795","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"},{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":1,"y":0,"z":0},"id":"f5c2024e-4e41-4a03-ac20-55d2c71711f0","ownerId":"b4098aec-d2be-4455-bd80-9aa03e74a674"}],"isMainElement":false,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"532c6e5f-17bc-4482-a08d-68d478c66e26","id":"b4098aec-d2be-4455-bd80-9aa03e74a674","length1":47,"length2":0,"length3":0},{"connections":[{"connectedToId":"25269580-5548-4003-a541-7685e624d795","direction":{"x":-1,"y":0,"z":0},"id":"d6c4d6e2-8472-45e0-b689-a3441e572e96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"},{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":1,"y":0,"z":0},"id":"65777e38-c3d9-4e60-afa8-99f4c9a5cb96","ownerId":"5da027d9-7d0b-47bc-85aa-3257f477bf78"}],"isMainElement":true,"nodeSolverArticleCategory":4,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6b8be2a9-f108-4766-80aa-8910f3ac103e","id":"5da027d9-7d0b-47bc-85aa-3257f477bf78","length1":41.5,"length2":41.5,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: 'Unspecified Steel Threaded flange PN10 ',
            category: '',
            trimbleId: '25269580-5548-4003-a541-7685e624d795',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
          '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      },
      {
        nodeSolutionJson:
        '[{"connections":[{"connectedToId":"2cb39aa7-fb3b-4434-882c-373582048777","direction":{"x":-1,"y":0,"z":0},"id":"386b1afe-382c-4cc6-af26-c3b95e3d0d83","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"},{"connectedToId":"d512b97c-1ebc-4faa-83c8-593091874473","direction":{"x":1,"y":0,"z":0},"id":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","ownerId":"94a8f991-8c7d-4aa8-845a-7ef96458e30b"}],"isMainElement":false,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"94a8f991-8c7d-4aa8-845a-7ef96458e30b","length1":26,"length2":0,"length3":0},{"connections":[{"connectedToId":"be9c0a0b-c689-4b21-91f3-fecbb7be3220","direction":{"x":-1,"y":0,"z":0},"id":"922c6490-3add-47f7-ab78-2bc2e45bab07","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"},{"connectedToId":"6cbe0fe0-a47d-45b8-bc6e-8961322b1772","direction":{"x":1,"y":0,"z":0},"id":"d512b97c-1ebc-4faa-83c8-593091874473","ownerId":"35482e72-6fcf-4aa7-85e0-19253a2958b3"}],"isMainElement":true,"nodeSolverArticleCategory":8,"rotation":{"m11":1,"m12":0,"m13":0,"m14":0,"m21":0,"m22":1,"m23":0,"m24":0,"m31":0,"m32":0,"m33":1,"m34":0,"m41":0,"m42":0,"m43":0,"m44":1},"trimbleId":"6f6bdb15-ff6d-422e-a1d6-d3aa75d4c4de","id":"35482e72-6fcf-4aa7-85e0-19253a2958b3","length1":26,"length2":0,"length3":0}]',
        uniqueArticleData: [
          {
            count: 1,
            descriptionToDisplay: '',
            category: '',
            trimbleId: '386b1afe-382c-4cc6-af26-c3b95e3d0d83',
            trimbnail: ''
          }
        ]
      }
    ];
  }
}
