import { ProductItem, QuantityUom } from '@hcworkspace/sxmobile/shared/model';

export const MOCK_PURCHASE_LIST_ITEMS: ProductItem[] = [
  {
    id: '1',
    thumbnail: 'yellow',
    productName: 'Copper Building Wire Thw -300-yel-37str cu-500r',
    manufacturerName:
      'Cooper Building some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    manufacturerCatalogCode:
      'THW-300-YEL-37S some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    quantity: 500,
    quantityUom: QuantityUom.FT,
    comment: '',
    upc: ' 98010012046',
    commodityName: 'Copper Building Wire Thw-Tw-Str',
    countryOfOriginName: 'USA',
    description: '300-1C THW-2 600V CU-37STR PVC 90D NO-JKT-YEL-500RL-WIRE',
  },
  {
    id: '10',
    thumbnail: 'brown',
    productName: 'Copper Building Wire Thw -300-yel-37str cu-500r',
    manufacturerName:
      'Cooper Building some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    manufacturerCatalogCode:
      'THW-300-BRN-37S some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    quantity: 0,
    quantityUom: QuantityUom.EA,
    comment: '',
    upc: ' 98010012046',
    commodityName: 'Copper Building Wire Thw-Tw-Str',
    countryOfOriginName: 'USA',
    description: '300-1C THW-2 600V CU-37STR PVC 90D NO-JKT-YEL-500RL-WIRE',
  },
  {
    id: '2',
    thumbnail: 'silver',
    productName: 'Copper Building Wire Thw -300-yel-37str cu-500r',
    manufacturerName:
      'Cooper Building some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    manufacturerCatalogCode:
      'THW-300-GRY-37S some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    quantity: 500,
    quantityUom: QuantityUom.BG,
    comment: '',
    upc: ' 98010012046',
    commodityName: 'Copper Building Wire Thw-Tw-Str',
    countryOfOriginName: 'USA',
    description: '300-1C THW-2 600V CU-37STR PVC 90D NO-JKT-YEL-500RL-WIRE',
  },
  {
    id: '3',
    thumbnail: 'red',
    productName: 'Copper Building Wire Thw -300-yel-37str cu-500r',
    manufacturerName:
      'Cooper Building some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    manufacturerCatalogCode:
      'THW-300-RED-37S some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    quantity: 500,
    quantityUom: QuantityUom.PS,
    comment: '',
    upc: ' 98010012046',
    commodityName: 'Copper Building Wire Thw-Tw-Str',
    countryOfOriginName: 'USA',
    description: '300-1C THW-2 600V CU-37STR PVC 90D NO-JKT-YEL-500RL-WIRE',
  },
  {
    id: '4',
    thumbnail: 'green',
    productName: 'Copper Building Wire Thw -300-yel-37str cu-500r',
    manufacturerName:
      'Cooper Building some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    manufacturerCatalogCode:
      'THW-300-GRN-37S some long text goes here some long text goes here some long text goes here some long text goes here some long text goes here',
    quantity: null,
    quantityUom: null,
    comment: '',
    upc: ' 98010012046',
    commodityName: 'Copper Building Wire Thw-Tw-Str',
    countryOfOriginName: 'USA',
    description: '300-1C THW-2 600V CU-37STR PVC 90D NO-JKT-YEL-500RL-WIRE',
  },
];

export const CUSTOM_ITEM: ProductItem = {
  id: new Date().getTime().toString(),
  thumbnail: null,
  productName: '',
  description: '',
  quantity: 1,
  comment: '',
  isCustom: true,
};
