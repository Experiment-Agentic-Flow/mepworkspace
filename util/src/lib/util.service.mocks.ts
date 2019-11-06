/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
    typeTranslateKey,
    searchModeContains,
    incomingDiameterTranslateKey,
    outgoingDiameterTranslateKey
} from './util-data';

export class UtilServiceMocks {
    static get diameter1Description() {
        return [
            {
                disabled: false,
                displayValue: '16',
                measureUnit: 0,
                softSelected: false,
                sortingValue: undefined,
                value: '16'
            },
            {
                disabled: false,
                displayValue: '50',
                measureUnit: 0,
                softSelected: false,
                sortingValue: 50,
                value: '50'
            },
            {
                disabled: false,
                displayValue: '60',
                measureUnit: 0,
                softSelected: false,
                sortingValue: undefined,
                value: '60'
            },
            {
                disabled: false,
                displayValue: '89',
                measureUnit: 0,
                softSelected: false,
                sortingValue: 89,
                value: '89'
            },
            {
                disabled: false,
                displayValue: 'Flexible Pipe',
                measureUnit: 0,
                softSelected: false,
                sortingValue: undefined,
                value: 'Flexible Pipe'
            },
            {
                disabled: false,
                displayValue: 'Pipe',
                measureUnit: 0,
                softSelected: false,
                sortingValue: undefined,
                value: 'Pipe'
            },
            {
                disabled: false,
                displayValue: '1mm',
                measureUnit: 2,
                softSelected: false,
                sortingValue: 1,
                value: '1mm'
            },
            {
                disabled: false,
                displayValue: 'DN 15',
                measureUnit: 4,
                softSelected: false,
                sortingValue: 15,
                value: 'DN15'
            }
        ];
    }

    static get category() {
        return {
            propertyName: 'Diameter1Description',
            sortingPropertyName: 'Diameter1',
            translationKey: 'diameter'
        };
    }

    static get properties() {
        return [
            {
                propertyName: 'Type',
                translationKey: typeTranslateKey,
                searchMode: searchModeContains
            },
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
        ];
    }

    static get components() {
        return [
            {
                id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            BodyOuterDiameter: 0,
                            ConnectionType1: 15,
                            Diameter1: undefined,
                            Diameter1Description: '16',
                            ExternalLength1: 11,
                            InsulationThickness: 0,
                            Language: 'EN-EN',
                            Length1: 0,
                            Length2: 15,
                            Length3: 0,
                            NormId: 0,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            ProductSeries: '1M',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover'
                        }
                    }
                }
            },
            {
                id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            BodyOuterDiameter: 0,
                            ConnectionType1: 15,
                            Diameter1: 89,
                            Diameter1Description: '89',
                            ExternalLength1: 38,
                            InsulationThickness: 0,
                            Language: 'EN-EN',
                            Length1: 0,
                            Length2: 39,
                            Length3: 0,
                            NormId: 0,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            ProductSeries: '1M',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover'
                        }
                    }
                }
            },
            {
                id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            Diameter1: undefined,
                            Diameter1Description: 'Pipe',
                            Language: 'EN-EN',
                            Type: 'Cover'
                        }
                    }
                }
            },
            {
                id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            Diameter1: undefined,
                            Diameter1Description: 'Flexible Pipe',
                            Language: 'EN-EN',
                            Type: 'Cover'
                        }
                    }
                }
            },
            {
                id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            BodyOuterDiameter: 0,
                            ConnectionType1: 15,
                            Diameter1: undefined,
                            Diameter1Description: '60',
                            ExternalLength1: 11,
                            InsulationThickness: 0,
                            Language: 'EN-EN',
                            Length1: 0,
                            Length2: 15,
                            Length3: 0,
                            NormId: 0,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            ProductSeries: '1M',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover'
                        }
                    }
                }
            },
            {
                id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            BodyOuterDiameter: 0,
                            ConnectionType1: 15,
                            Diameter1: 50,
                            Diameter1Description: '50',
                            ExternalLength1: 38,
                            InsulationThickness: 0,
                            Language: 'EN-EN',
                            Length1: 0,
                            Length2: 39,
                            Length3: 0,
                            NormId: 0,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            ProductSeries: '1M',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover'
                        }
                    }
                }
            },
            {
                id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            BodyOuterDiameter: 0,
                            ConnectionType1: 15,
                            Diameter1: 15,
                            Diameter1Description: 'DN15',
                            ExternalLength1: 38,
                            InsulationThickness: 0,
                            Language: 'EN-EN',
                            Length1: 0,
                            Length2: 39,
                            Length3: 0,
                            NormId: 0,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            ProductSeries: '1M',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover'
                        }
                    }
                }
            },
            {
                id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
                attributeSets: {
                    catalogArticle: {
                        data: {
                            ArticleProviderName: 'Unspecified',
                            BodyOuterDiameter: 0,
                            ConnectionType1: 15,
                            Diameter1: 1,
                            Diameter1Description: '1mm',
                            ExternalLength1: 38,
                            InsulationThickness: 0,
                            Language: 'EN-EN',
                            Length1: 0,
                            Length2: 39,
                            Length3: 0,
                            NormId: 0,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            ProductSeries: '1M',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover'
                        }
                    }
                }
            }
        ];
    }

    static get itemWithComponents() {
        return {
            category: 'endPiece',
            components: UtilServiceMocks.components
        };
    }

    static get selectableItems() {
        return {
            selectableItems: {
                Type: [
                    {
                        disabled: false,
                        displayValue: 'Cover',
                        measureUnit: 0,
                        softSelected: false,
                        sortingValue: undefined,
                        value: 'Cover'
                    }
                ],
                Diameter1Description: UtilServiceMocks.diameter1Description
            }
        };
    }

    static get itemWithoutComponents() {
        return {
            category: 'endPiece',
            components: []
        };
    }

    static get emptySelectableItems() {
        return {
            selectableItems: {}
        };
    }

    static get categories() {
        return new Map([
            ['endPiece', [UtilServiceMocks.properties[0], UtilServiceMocks.properties[1]]],
            ['bend', UtilServiceMocks.properties],
            ['connection', UtilServiceMocks.properties]
        ]);
    }

    static get categoriesKeys() {
        return [
            {
                id: 'bend',
                name: 'bend'
            },
            {
                id: 'connection',
                name: 'connection'
            },
            {
                id: 'endPiece',
                name: 'endPiece'
            }
        ];
    }

    static get itemWithOneComponent() {
        return {
            category: UtilServiceMocks.category,
            component: UtilServiceMocks.components[0]
        };
    }

    static get itemWithDiameter1Description() {
        return {
            Diameter1Description: [UtilServiceMocks.diameter1Description[0]]
        };
    }

    static get itemWithOneComponentWithUndefinedData() {
        return {
            category: UtilServiceMocks.category,
            component: {
                id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
                attributeSets: {
                    catalogArticle: {
                        data: undefined
                    }
                }
            }
        };
    }

    static get itemWithEmptyDiameter1Description() {
        return {
            Diameter1Description: []
        };
    }

    static get itemWithUndefinedComponent() {
        return {
            category: UtilServiceMocks.category,
            component: undefined
        };
    }
}
