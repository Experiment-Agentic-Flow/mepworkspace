import { convertNestedJsonToFlat, overrideJSON } from "./json.util";

describe('JSON Utilities', () => {
    it('Should override particular property in JSON', () => {
        const originalJSON = {
            itemDescription: "Item Description",
            defaultComponents: {
                searchBar: {
                    searchTermRequired: 'Search Term Required'
                },
                resultGrid: {
                    noResultsFound: 'No Results Found'
                }
            }
        }
        const overrideValue = {
            itemDescription: 'Item Description Spec',
            defaultComponents: {
                resultGrid: {
                    noResultsFound: 'No Results Found Spec'
                }
            }
        }

        overrideJSON(originalJSON, overrideValue);

        expect(originalJSON.itemDescription).toEqual('Item Description Spec');
        expect(originalJSON.defaultComponents.resultGrid.noResultsFound).toEqual('No Results Found Spec');
    });

    it('Should replace original JSON value if override value is emtpy', () => {
        const originalJSON = {
            itemDescription: "Item Description",
            defaultComponents: {
                searchBar: {
                    searchTermRequired: 'Search Term Required'
                },
                resultGrid: {
                    noResultsFound: 'No Results Found'
                }
            }
        }
        const overrideValue = {}

        overrideJSON(originalJSON, overrideValue);

        expect(originalJSON).toEqual({
            itemDescription: "Item Description",
            defaultComponents: {
                searchBar: {
                    searchTermRequired: 'Search Term Required'
                },
                resultGrid: {
                    noResultsFound: 'No Results Found'
                }
            }
        });
    });

    it('Should convert nested JSON to flat', () => {
        const nestedJSON = {
            estimateName: 'Estimate Name',
            takeOffItems: [
                {
                    id: '1',
                    price: {
                        materialPrice: 100,
                        labourHours: 10
                    }
                },
                {
                    id: '2',
                    price: {
                        materialPrice: 200,
                        labourHours: 15
                    }
                }
            ],
            total: {
                totalMaterialPrice: 300,
                totalLabourHours: 25
            }
        }

        const flatJSON = convertNestedJsonToFlat(nestedJSON);

        expect(flatJSON).toEqual({
            "estimateName": 'Estimate Name',
            "takeOffItems.0.id": "1",
            "takeOffItems.0.price.materialPrice": 100,
            "takeOffItems.0.price.labourHours": 10,
            "takeOffItems.1.id": '2',
            "takeOffItems.1.price.materialPrice": 200,
            "takeOffItems.1.price.labourHours": 15,
            "total.totalMaterialPrice": 300,
            "total.totalLabourHours": 25
        })
    })

    it('Should convert array object to flat json', () => {
        const arrayObject = [
            {
                id: '1',
                price: {
                    materialPrice: 100,
                    labourHours: 10
                },
                sizes: []
            },
            {
                id: '2',
                price: {
                    materialPrice: 200,
                    labourHours: 15
                },
                sizes: ['1/2', '1/4']
            }
        ]


        const flatJSON = convertNestedJsonToFlat(arrayObject);

        expect(flatJSON).toEqual({
            "0.id": "1",
            "0.price.materialPrice": 100,
            "0.price.labourHours": 10,
            "0.sizes": [],
            "1.id": '2',
            "1.price.materialPrice": 200,
            "1.price.labourHours": 15,
            "1.sizes.0": '1/2',
            "1.sizes.1": '1/4'
        })
    })
})