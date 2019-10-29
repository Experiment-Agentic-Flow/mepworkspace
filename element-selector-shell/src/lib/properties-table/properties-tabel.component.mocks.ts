/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MeasureUnit } from '@contentselectorworkspacenew/es/util';
import { of } from 'rxjs';

export class PropertiesTableComponentMocks {


    static divMock = document.createElement('div') as HTMLElement;

    private static readonly keyDownEventElement = {
        nextElementSibling: { focus: () => { } }
    };

    private static get diameterList() {
        return [
            {
                displayValue: '12',
                value: '12',
                disabled: false,
                softSelected: false,
                measureUnit: MeasureUnit.none
            },
            {
                displayValue: '14',
                value: '14',
                disabled: false,
                softSelected: false,
                measureUnit: MeasureUnit.none
            },
            {
                displayValue: '14',
                value: '14',
                disabled: false,
                softSelected: false,
                measureUnit: MeasureUnit.none
            },
            {
                displayValue: '16',
                value: '16',
                disabled: false,
                softSelected: false,
                measureUnit: MeasureUnit.none
            }
        ];
    }

    static get propertiesMock() {
        return [
            { propertyName: 'Type' },
            { propertyName: 'Diameter1' },
            { propertyName: 'Diameter2' }
        ];
    }

    static get itemMock() {
        return {
            displayValue: 'DN 10',
            value: 'DN10',
            measureUnit: MeasureUnit.DN,
            disabled: false,
            softSelected: false
        };
    }

    static get getManufacturersAndProductLines() {
        return jasmine.createSpyObj('DataAccessMsdsService', [
            'getManufacturersAndProductLines'
        ]);
    }

    static get storeMock() {
        return {
            pipe() {
                return of({
                    selectablePropertiesHeader: [],
                    selectablePropertiesContent: [],
                    components: []
                });
            },
            dispatch() { }
        };
    }

    static get collectionMock(): HTMLCollectionOf<Element> {
        return {
            ...[
                {
                    ...PropertiesTableComponentMocks.divMock,
                    getElementsByClassName: () => {
                        return {
                            item: index => {
                                return PropertiesTableComponentMocks.divMock;
                            }
                        };
                    }
                }
            ],
            item: () => {
                return PropertiesTableComponentMocks.divMock;
            },
            namedItem: () => {
                return PropertiesTableComponentMocks.divMock;
            }
        };
    }

    static get selectableProps() {
        return { ['Type']: ['TypeTest1', 'TypeTest2'] };
    }

    static get keyUpEvent() {
        return { event: { type: 'keyup' }, value: 'Flex Pipe' };
    }

    static get keyDownEvent() {
        return {
            event: { type: 'keydown' },
            value: 'Flex Pipe'
        };
    }

    static get selectableItem() {
        return [
            {
                displayValue: 'DN 10',
                value: 'DN10',
                measureUnit: MeasureUnit.DN
            }
        ];
    }

    static get selectableItems() {
        return [
            {
                displayValue: 'DN 10',
                value: 'DN10',
                measureUnit: MeasureUnit.DN
            },
            {
                displayValue: 'DN 11',
                value: 'DN11',
                measureUnit: MeasureUnit.DN
            }
        ];
    }

    static get selectedItemInList() {
        return [
            {
                property: 'Type',
                selectedValue: {
                    value: 'Flex Pipe',
                    searchValue: 'Flex Pipe',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                }
            }
        ];
    }

    static get keyDownEventCode38() {
        return {
            event: { keyCode: 38 },
            element: PropertiesTableComponentMocks.keyDownEventElement
        };
    }

    static get keyDownEventCode40() {
        return {
            event: { keyCode: 40 },
            element: PropertiesTableComponentMocks.keyDownEventElement
        };
    }

    static get keyDownEventCodeUndefined() {
        return {
            event: { keyCode: undefined },
            element: PropertiesTableComponentMocks.keyDownEventElement
        };
    }

    static get selectedItem() {
        return {
            value: 'Test',
            searchValue: 'Test',
            measureUnit: MeasureUnit.none,
            disabled: false,
            softSelected: false
        };
    }

    static get selectableProperties() {
        return {
            Type: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: MeasureUnit.none,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '14',
                    displayValue: '14',
                    measureUnit: MeasureUnit.none,
                    disabled: false,
                    softSelected: true
                }
            ],
            Diameter: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: MeasureUnit.none,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '16',
                    displayValue: '16',
                    measureUnit: MeasureUnit.none,
                    disabled: true,
                    softSelected: false
                }
            ]
        };
    }

    static get selectedItems() {
        return [
            {
                selectedValue: {
                    value: '12',
                    displayValue: '12',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.DN
                },
                property: 'Type'
            },
            {
                selectedValue: {
                    value: '12',
                    displayValue: '12',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.DN
                },
                property: 'Diameter1'
            }
        ];
    }

    static get selectedTypeItem() {
        return [
            {
                selectedValue: {
                    value: '12',
                    displayValue: '12',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.DN
                },
                property: 'Type'
            }
        ];
    }

    static get selectedDiameter16Item() {
        return [
            {
                selectedValue: {
                    value: '16',
                    displayValue: '16',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.DN
                },
                property: 'Diameter1'
            }
        ];
    }

    static get selectedDiameter12Item() {
        return [
            {
                selectedValue: {
                    value: '12',
                    displayValue: '12',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.DN
                },
                property: 'Diameter1'
            }
        ];
    }

    static get selectablePropertiesWithOneDisabledTypeItem() {
        return {
            ['Type']: [
                {
                    displayValue: '12',
                    value: '12',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                },
                {
                    displayValue: '14',
                    value: '14',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                },
                {
                    displayValue: '14',
                    value: '14',
                    disabled: true,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                },
                {
                    displayValue: '16',
                    value: '16',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                }
            ],
            ['Diameter1']: PropertiesTableComponentMocks.diameterList,
            ['Diameter2']: PropertiesTableComponentMocks.diameterList
        };
    }

    static get selectablePropertiesWithOneEnabledTypeItem() {
        return {
            ['Type']: [
                {
                    displayValue: '12',
                    value: '12',
                    disabled: true,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                },
                {
                    displayValue: '14',
                    value: '14',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                },
                {
                    displayValue: '14',
                    value: '14',
                    disabled: true,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                },
                {
                    displayValue: '16',
                    value: '16',
                    disabled: true,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                }
            ],
            ['Diameter1']: PropertiesTableComponentMocks.diameterList,
            ['Diameter2']: PropertiesTableComponentMocks.diameterList
        };
    }

    static get invalidTypeSelectableProp() {
        return {
            ['Type']: [
                {
                    displayValue: '-',
                    value: '-',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                }
            ],
            ['Diameter1']: PropertiesTableComponentMocks.diameterList,
            ['Diameter2']: PropertiesTableComponentMocks.diameterList
        };
    }

    static get softSelectedItem() {
        return [
            {
                property: 'Type',
                selectedValue: {
                    value: 'Cover',
                    displayValue: 'Cover',
                    disabled: false,
                    softSelected: true,
                    measureUnit: MeasureUnit.none
                }
            }
        ];
    }

    static get selectedDiameterItem() {
        return [
            {
                property: 'Diameter1Description',
                selectedValue: {
                    value: '89',
                    displayValue: '89',
                    disabled: false,
                    softSelected: false,
                    measureUnit: MeasureUnit.none
                }
            }
        ];
    }

    static get componentsQueryResultWithCorrectTrimbleId() {
        return [
            {
                id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:07Z',
                            lastModifiedTime: '2019-06-06T12:02:07Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cover 16',
                            manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                            productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                            sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                            usage: 'Piping',
                            category: 'ENDPIECE',
                            subcategory: 'ROUNDED'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularEndPieceCover',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:07Z',
                            lastModifiedTime: '2019-06-06T12:02:07Z',
                            state: 'Valid'
                        },
                        data: {
                            Diameter1Description: '16',
                            Diameter1: 16,
                            Length2: 15,
                            Length3: 0,
                            ConnectionType1: 15,
                            Length1: 0,
                            ExternalLength1: 11,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'Unspecified',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover',
                            Language: 'EN-EN',
                            ProductSeries: '1M',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'cbc06150-3e39-43f2-b3bf-bb90dacf8f26_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                        etag: '1567432694'
                    }
                }
            },
            {
                id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:14Z',
                            lastModifiedTime: '2019-06-06T12:02:14Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cover 89',
                            manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                            productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                            sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                            usage: 'Piping',
                            category: 'ENDPIECE',
                            subcategory: 'ROUNDED'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularEndPieceCover',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:14Z',
                            lastModifiedTime: '2019-06-06T12:02:14Z',
                            state: 'Valid'
                        },
                        data: {
                            Diameter1Description: '89',
                            Diameter1: 89,
                            Length2: 39,
                            Length3: 0,
                            ConnectionType1: 15,
                            Length1: 0,
                            ExternalLength1: 38,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'Unspecified',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover',
                            Language: 'EN-EN',
                            ProductSeries: '1M',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                        etag: '1567432698'
                    }
                }
            },
            {
                id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:24Z',
                            lastModifiedTime: '2019-06-06T12:02:24Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cover 52',
                            manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                            productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                            sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                            usage: 'Piping',
                            category: 'ENDPIECE',
                            subcategory: 'ROUNDED'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularEndPieceCover',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:24Z',
                            lastModifiedTime: '2019-06-06T12:02:24Z',
                            state: 'Valid'
                        },
                        data: {
                            Diameter1Description: '52',
                            Diameter1: 52,
                            Length2: 14,
                            Length3: 0,
                            ConnectionType1: 15,
                            Length1: 0,
                            ExternalLength1: 32,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'Unspecified',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover',
                            Language: 'EN-EN',
                            ProductSeries: '1M',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                        etag: '1567432703'
                    }
                }
            }
        ];
    }

    static get componentsQueryResultWithoutTrimbleId() {
        return [
            {
                id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:07Z',
                            lastModifiedTime: '2019-06-06T12:02:07Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cover 16',
                            manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                            productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                            sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                            usage: 'Piping',
                            category: 'ENDPIECE',
                            subcategory: 'ROUNDED'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularEndPieceCover',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:07Z',
                            lastModifiedTime: '2019-06-06T12:02:07Z',
                            state: 'Valid'
                        },
                        data: {
                            Diameter1Description: '16',
                            Diameter1: 16,
                            Length2: 15,
                            Length3: 0,
                            ConnectionType1: 15,
                            Length1: 0,
                            ExternalLength1: 11,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'Unspecified',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover',
                            Language: 'EN-EN',
                            ProductSeries: '1M',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'cbc06150-3e39-43f2-b3bf-bb90dacf8f26_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                        etag: '1567432694'
                    }
                }
            },
            {
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:14Z',
                            lastModifiedTime: '2019-06-06T12:02:14Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cover 89',
                            manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                            productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                            sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                            usage: 'Piping',
                            category: 'ENDPIECE',
                            subcategory: 'ROUNDED'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularEndPieceCover',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:14Z',
                            lastModifiedTime: '2019-06-06T12:02:14Z',
                            state: 'Valid'
                        },
                        data: {
                            Diameter1Description: '89',
                            Diameter1: 89,
                            Length2: 39,
                            Length3: 0,
                            ConnectionType1: 15,
                            Length1: 0,
                            ExternalLength1: 38,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'Unspecified',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover',
                            Language: 'EN-EN',
                            ProductSeries: '1M',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                        etag: '1567432698'
                    }
                }
            },
            {
                id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:24Z',
                            lastModifiedTime: '2019-06-06T12:02:24Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cover 52',
                            manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                            productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                            sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                            usage: 'Piping',
                            category: 'ENDPIECE',
                            subcategory: 'ROUNDED'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularEndPieceCover',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-06T12:02:24Z',
                            lastModifiedTime: '2019-06-06T12:02:24Z',
                            state: 'Valid'
                        },
                        data: {
                            Diameter1Description: '52',
                            Diameter1: 52,
                            Length2: 14,
                            Length3: 0,
                            ConnectionType1: 15,
                            Length1: 0,
                            ExternalLength1: 32,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'Unspecified',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'ROUNDED',
                            Type: 'Cover',
                            Language: 'EN-EN',
                            ProductSeries: '1M',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                        etag: '1567432703'
                    }
                }
            }
        ];
    }

    static get softSelectedDiameterItem() {
        return [
            {
                property: 'Diameter1',
                selectedValue: {
                    value: 'Cover',
                    displayValue: 'Cover',
                    disabled: false,
                    softSelected: true,
                    measureUnit: MeasureUnit.none
                }
            }
        ];
    }

    static get selectedItemWithInvalidSelectedValue() {
        return [
            {
                property: 'Type',
                selectedValue: undefined
            }
        ];
    }

    static get selectedItemWithInvalidDisplayValue() {
        return [
            {
                property: 'Type',
                selectedValue: {
                    value: 'Cover',
                    displayValue: undefined,
                    disabled: false,
                    softSelected: true,
                    measureUnit: MeasureUnit.none
                }
            }
        ];
    }

    static get selectedItemsForFiltering() {
        return [
            {
                property: 'Type',
                selectedValue: {
                    value: 'Cross Distributor F/F/F/F',
                    displayValue: 'Cross Distributor F/F/F/F',
                    measureUnit: MeasureUnit.none,
                    disabled: false,
                    softSelected: false
                }
            },
            {
                property: 'Diameter2Description',
                selectedValue: {
                    value: '22',
                    displayValue: '22',
                    measureUnit: MeasureUnit.none,
                    disabled: false,
                    softSelected: false
                }
            },
            {
                property: 'Diameter3Description',
                selectedValue: {
                    value: '18',
                    displayValue: '18',
                    measureUnit: MeasureUnit.none,
                    disabled: false,
                    softSelected: false
                }
            }
        ];
    }

    static get unselectedColumns() {
        return [
            'Diameter1Description',
            'Diameter4Description'
        ];
    }

    static get selectablePropertiesForFiltering() {
        return {
            Type: [
                {
                    value: 'Cross Distributor F/F/F/F',
                    displayValue: 'Cross Distributor F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: 'Cross F/F/F/F',
                    displayValue: 'Cross F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter1Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter2Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter3Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter4Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ]
        };
    }

    static get expectedSelectablePropertiesForFiltering() {
        return {
            Type: [
                {
                    value: 'Cross Distributor F/F/F/F',
                    displayValue: 'Cross Distributor F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: 'Cross F/F/F/F',
                    displayValue: 'Cross F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter1Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: true,
                    softSelected: false
                }
            ],
            Diameter2Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter3Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter4Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ]
        };
    }

    static get dataQueryResult1() {
        return [
            {
                id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:46Z',
                            lastModifiedTime: '2019-06-24T12:38:46Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 18-18-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:46Z',
                            lastModifiedTime: '2019-06-24T12:38:46Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 16,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 16,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412431',
                            ManufacturerArtNo: '1241811815.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 18-18-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 17,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 17,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334818',
                            ManufacturerArtNo: '1241801812',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 22-22-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 11,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 11,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334832',
                            ManufacturerArtNo: '1241802212',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 15-15-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 16,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 16,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412424',
                            ManufacturerArtNo: '12418115.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 18-18-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 16,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 16,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334825',
                            ManufacturerArtNo: '1241801815',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 22-22-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412448',
                            ManufacturerArtNo: '1241812215.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 28-28-18-18',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 18,
                            Diameter4Description: '18',
                            Length4: 16,
                            ExternalLength4: 20,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 18,
                            Diameter3Description: '18',
                            Length3: 16,
                            ExternalLength3: 20,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 28,
                            Diameter2Description: '28',
                            Length2: 19,
                            ExternalLength2: 27,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 28,
                            Diameter1Description: '28',
                            Length1: 19,
                            ExternalLength1: 27,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412462',
                            ManufacturerArtNo: '1241812818.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 15-15-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 18,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 18,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334795',
                            ManufacturerArtNo: '12418015',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: '82929670-4e5d-407b-8e1f-adbaffed5552',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 28-28-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 28,
                            Diameter2Description: '28',
                            Length2: 19,
                            ExternalLength2: 27,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 28,
                            Diameter1Description: '28',
                            Length1: 19,
                            ExternalLength1: 27,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412455',
                            ManufacturerArtNo: '1241812815.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 22-22-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334849',
                            ManufacturerArtNo: '1241802215',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 22-22-18-18',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 18,
                            Diameter4Description: '18',
                            Length4: 16,
                            ExternalLength4: 20,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 18,
                            Diameter3Description: '18',
                            Length3: 16,
                            ExternalLength3: 20,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343411021',
                            ManufacturerArtNo: '1241812218.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
                        etag: '1566563721'
                    }
                }
            },
            {
                id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 15-15-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 17,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 17,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334801',
                            ManufacturerArtNo: '1241801512',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
                        etag: '1566563721'
                    }
                }
            }
        ];
    }

    static get expectedSelectablePropertiesWithDisableElement() {
        return {
            Type: [
                {
                    value: 'Cross Distributor F/F/F/F',
                    displayValue: 'Cross Distributor F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: 'Cross F/F/F/F',
                    displayValue: 'Cross F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter1Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: true,
                    softSelected: false
                }
            ],
            Diameter2Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter3Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter4Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ]
        };
    }

    static get dataQueryResult2() {
        return [
            {
                id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:46Z',
                            lastModifiedTime: '2019-06-24T12:38:46Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 18-18-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:46Z',
                            lastModifiedTime: '2019-06-24T12:38:46Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 16,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 16,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412431',
                            ManufacturerArtNo: '1241811815.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 18-18-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 17,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 17,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334818',
                            ManufacturerArtNo: '1241801812',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 22-22-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 11,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 11,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334832',
                            ManufacturerArtNo: '1241802212',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 15-15-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 16,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 16,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412424',
                            ManufacturerArtNo: '12418115.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 18-18-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 16,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 16,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334825',
                            ManufacturerArtNo: '1241801815',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 22-22-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412448',
                            ManufacturerArtNo: '1241812215.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 28-28-18-18',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 18,
                            Diameter4Description: '18',
                            Length4: 16,
                            ExternalLength4: 20,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 18,
                            Diameter3Description: '18',
                            Length3: 16,
                            ExternalLength3: 20,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 28,
                            Diameter2Description: '28',
                            Length2: 19,
                            ExternalLength2: 27,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 28,
                            Diameter1Description: '28',
                            Length1: 19,
                            ExternalLength1: 27,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412462',
                            ManufacturerArtNo: '1241812818.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 15-15-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 18,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 18,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334795',
                            ManufacturerArtNo: '12418015',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: '82929670-4e5d-407b-8e1f-adbaffed5552',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 28-28-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 28,
                            Diameter2Description: '28',
                            Length2: 19,
                            ExternalLength2: 27,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 28,
                            Diameter1Description: '28',
                            Length1: 19,
                            ExternalLength1: 27,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412455',
                            ManufacturerArtNo: '1241812815.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 22-22-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334849',
                            ManufacturerArtNo: '1241802215',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 22-22-18-18',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 18,
                            Diameter4Description: '18',
                            Length4: 16,
                            ExternalLength4: 20,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 18,
                            Diameter3Description: '18',
                            Length3: 16,
                            ExternalLength3: 20,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343411021',
                            ManufacturerArtNo: '1241812218.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
                        etag: '1566563721'
                    }
                }
            },
            {
                id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 15-15-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 17,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 17,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334801',
                            ManufacturerArtNo: '1241801512',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
                        etag: '1566563721'
                    }
                }
            }
        ];
    }

    static get selectedColumns() {
        return ['Type', 'Diameter2Description', 'Diameter3Description'];
    }

    static get selectablePropsForFilterColumns() {
        return {
            Type: [
                {
                    value: 'Cross Distributor F/F/F/F',
                    displayValue: 'Cross Distributor F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: 'Cross F/F/F/F',
                    displayValue: 'Cross F/F/F/F',
                    measureUnit: 0,
                    disabled: true,
                    softSelected: false
                }
            ],
            Diameter1Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: true,
                    softSelected: false
                }
            ],
            Diameter2Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter3Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter4Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ]
        };
    }

    static get selectablePropsForFilterColumns2() {
        return {
            Type: [
                {
                    value: 'Cross Distributor F/F/F/F',
                    displayValue: 'Cross Distributor F/F/F/F',
                    measureUnit: 0,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: 'Cross F/F/F/F',
                    displayValue: 'Cross F/F/F/F',
                    measureUnit: 0,
                    disabled: true,
                    softSelected: false
                }
            ],
            Diameter1Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: true,
                    softSelected: false
                }
            ],
            Diameter2Description: [
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '22',
                    displayValue: '22',
                    measureUnit: 0,
                    sortingValue: 22,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '28',
                    displayValue: '28',
                    measureUnit: 0,
                    sortingValue: 28,
                    disabled: true,
                    softSelected: false
                }
            ],
            Diameter3Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: false,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ],
            Diameter4Description: [
                {
                    value: '12',
                    displayValue: '12',
                    measureUnit: 0,
                    sortingValue: 12,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '15',
                    displayValue: '15',
                    measureUnit: 0,
                    sortingValue: 15,
                    disabled: true,
                    softSelected: false
                },
                {
                    value: '18',
                    displayValue: '18',
                    measureUnit: 0,
                    sortingValue: 18,
                    disabled: false,
                    softSelected: false
                }
            ]
        };
    }

    static get dataQueryResult3() {
        return [
            {
                id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:46Z',
                            lastModifiedTime: '2019-06-24T12:38:46Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 18-18-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:46Z',
                            lastModifiedTime: '2019-06-24T12:38:46Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 16,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 16,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412431',
                            ManufacturerArtNo: '1241811815.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 18-18-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 17,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 17,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334818',
                            ManufacturerArtNo: '1241801812',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 22-22-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 11,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 11,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334832',
                            ManufacturerArtNo: '1241802212',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 15-15-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 16,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 16,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412424',
                            ManufacturerArtNo: '12418115.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
                        etag: '1566563719'
                    }
                }
            },
            {
                id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 18-18-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 18,
                            Diameter2Description: '18',
                            Length2: 16,
                            ExternalLength2: 20,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 18,
                            Diameter1Description: '18',
                            Length1: 16,
                            ExternalLength1: 20,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334825',
                            ManufacturerArtNo: '1241801815',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 22-22-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:47Z',
                            lastModifiedTime: '2019-06-24T12:38:47Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412448',
                            ManufacturerArtNo: '1241812215.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 28-28-18-18',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 18,
                            Diameter4Description: '18',
                            Length4: 16,
                            ExternalLength4: 20,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 18,
                            Diameter3Description: '18',
                            Length3: 16,
                            ExternalLength3: 20,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Length2: 19,
                            ExternalLength2: 27,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 28,
                            Diameter1Description: '28',
                            Length1: 19,
                            ExternalLength1: 27,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412462',
                            ManufacturerArtNo: '1241812818.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 15-15-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 18,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 18,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334795',
                            ManufacturerArtNo: '12418015',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: '82929670-4e5d-407b-8e1f-adbaffed5552',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 28-28-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:48Z',
                            lastModifiedTime: '2019-06-24T12:38:48Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 16,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 16,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 28,
                            Diameter2Description: '28',
                            Length2: 19,
                            ExternalLength2: 27,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 28,
                            Diameter1Description: '28',
                            Length1: 19,
                            ExternalLength1: 27,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343412455',
                            ManufacturerArtNo: '1241812815.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 22-22-15-15',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 15,
                            Diameter4Description: '15',
                            Length4: 42.5,
                            ExternalLength4: 18,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 15,
                            Diameter3Description: '15',
                            Length3: 42.5,
                            ExternalLength3: 18,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334849',
                            ManufacturerArtNo: '1241802215',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
                        etag: '1566563720'
                    }
                }
            },
            {
                id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross Distributor F/F/F/F 22-22-18-18',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 18,
                            Diameter4Description: '18',
                            Length4: 16,
                            ExternalLength4: 20,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 18,
                            Diameter3Description: '18',
                            Length3: 16,
                            ExternalLength3: 20,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 22,
                            Diameter2Description: '22',
                            Length2: 16,
                            ExternalLength2: 24,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 22,
                            Diameter1Description: '22',
                            Length1: 16,
                            ExternalLength1: 24,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343411021',
                            ManufacturerArtNo: '1241812218.1',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross Distributor F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'Cross Distributor',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
                        etag: '1566563721'
                    }
                }
            },
            {
                id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
                attributeSets: {
                    item: {
                        metadata: {
                            typeName: 'StabiComponent',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            name: 'Cross F/F/F/F 15-15-12-12',
                            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
                            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
                            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
                            usage: 'Piping',
                            category: 'DOUBLETEE',
                            subcategory: 'STANDARD'
                        }
                    },
                    catalogArticle: {
                        metadata: {
                            typeName: 'CatalogCircularDoubleTee',
                            typeVersion: '1.0',
                            version: 1,
                            creationTime: '2019-06-24T12:38:49Z',
                            lastModifiedTime: '2019-06-24T12:38:49Z',
                            state: 'Valid'
                        },
                        data: {
                            Angle3: 90,
                            Angle4: -90,
                            ZAngle3: 0,
                            ZAngle4: 0,
                            ConnectionType4: 32,
                            Diameter4: 12,
                            Diameter4Description: '12',
                            Length4: 42.5,
                            ExternalLength4: 16,
                            OuterDiameter4: 0,
                            OuterDiameterLength4: 0,
                            ConnectionType3: 32,
                            Diameter3: 12,
                            Diameter3Description: '12',
                            Length3: 42.5,
                            ExternalLength3: 16,
                            OuterDiameter3: 0,
                            OuterDiameterLength3: 0,
                            ConnectionType2: 32,
                            Diameter2: 15,
                            Diameter2Description: '15',
                            Length2: 17,
                            ExternalLength2: 18,
                            OuterDiameter2: 0,
                            OuterDiameterLength2: 0,
                            ConnectionType1: 32,
                            Diameter1: 15,
                            Diameter1Description: '15',
                            Length1: 17,
                            ExternalLength1: 18,
                            OuterDiameter1: 0,
                            OuterDiameterLength1: 0,
                            BodyOuterDiameter: 0,
                            InsulationThickness: 0,
                            ArticleProviderName: 'SANHA GmbH & Co. KG',
                            GTIN: '4021343334801',
                            ManufacturerArtNo: '1241801512',
                            ManufacturerUrl:
                                'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
                            Runner: 0,
                            Source: 0,
                            Subcategory: 'STANDARD',
                            Type: 'Cross F/F/F/F',
                            Language: 'EN-EN',
                            ProductSeries: 'FFFF',
                            NormId: 0
                        }
                    }
                },
                binaries: {
                    ModelGeometryTrimBim: {
                        type: 'TrimBim geometry',
                        description: 'TrimBim geometry generated with Stabiplan Content',
                        fileName:
                            '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
                        mimeType: 'application/octet-stream',
                        url:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
                        permanentUrl:
                            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
                        etag: '1566563721'
                    }
                }
            }
        ];
    }
}
