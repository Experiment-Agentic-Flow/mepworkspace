import { RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';

export const mockRequisitions: RequisitionDetails[] = [
  {
    id: 'REQ-12345',
    status: 'Rejected',
    requisitionName: 'Test 1',
    createdAt: new Date().toISOString(),
    items: [
      {
        id: 'ITEM-001',
        quantity: 10,
        quantityUom: 'kg',
        manufacturerName: 'Pigment Co.',
        manufacturerCatalogCode: 'PIG-001',
        description: 'Red Pigment',
        comment: 'Urgent delivery',
        thumbnail: 'assets/images/placeholders/brown.png',
      },
    ],
    projectName: 'Paint Project',
    needByDate: '2024-10-15T00:00:00Z',
    comment: 'Test',
  },
  {
    id: 'REQ-12345',
    status: 'Submitted',
    requisitionName: 'Test 2',
    createdAt: new Date().toISOString(),
    items: [
      {
        id: 'ITEM-001',
        quantity: 10,
        quantityUom: 'kg',
        manufacturerName: 'Pigment Co.',
        manufacturerCatalogCode: 'PIG-001',
        description: 'Red Pigment',
        comment: 'Urgent delivery',
      },
    ],
    projectName: 'Paint Project',
    needByDate: '2024-10-15T00:00:00Z',
  },
  {
    id: 'REQ-12345',
    status: 'Approved',
    requisitionName: 'Test 2',
    createdAt: new Date().toISOString(),
    items: [
      {
        id: 'ITEM-001',
        quantity: 10,
        quantityUom: 'kg',
        manufacturerName: 'Pigment Co.',
        manufacturerCatalogCode: 'PIG-001',
        description: 'Red Pigment',
        comment: 'Urgent delivery',
      },
    ],
    projectName: 'Paint Project',
    needByDate: '2024-10-15T00:00:00Z',
  },
];
