export interface MockProductData {
  id: string;
  description: string;
  catalogueNumber: string;
  size: string;
  isImperial: boolean;
  finish: string;
  manufacturer: string;
  price: number;
  per: string;
}

export interface MockManufacturerData {
  id: string;
  name: string;
}

export const mockProductData: MockProductData[] = [
  { id: '1', description: 'Pipe', catalogueNumber: 'CAT1', size: '2"', isImperial: true, finish: 'PVC', manufacturer: 'MAN1', price: 10.1, per: 'Each' },
  { id: '2', description: 'Pipe', catalogueNumber: 'CAT2', size: '4"', isImperial: true, finish: 'PVC', manufacturer: 'MAN1', price: 20.2, per: 'Each' },
  { id: '3', description: 'Pipe', catalogueNumber: 'CAT3', size: '8"', isImperial: true, finish: 'PVC', manufacturer: 'MAN1', price: 30.3, per: 'Each' },

  { id: '4', description: 'Pipe', catalogueNumber: 'CAT4', size: '2"', isImperial: true, finish: 'Iron', manufacturer: 'MAN2', price: 10.1, per: 'Each' },
  { id: '5', description: 'Pipe', catalogueNumber: 'CAT5', size: '4"', isImperial: true, finish: 'Iron', manufacturer: 'MAN2', price: 20.2, per: 'Each' },
  { id: '6', description: 'Pipe', catalogueNumber: 'CAT6', size: '8"', isImperial: true, finish: 'Iron', manufacturer: 'MAN2', price: 30.3, per: 'Each' },

  { id: '7', description: 'Elbow', catalogueNumber: 'CAT7', size: '2"', isImperial: true, finish: 'PVC', manufacturer: 'MAN1', price: 10.1, per: 'Each' },
  { id: '8', description: 'Elbow', catalogueNumber: 'CAT8', size: '4"', isImperial: true, finish: 'PVC', manufacturer: 'MAN1', price: 20.2, per: 'Each' },
  { id: '9', description: 'Elbow', catalogueNumber: 'CAT9', size: '8"', isImperial: true, finish: 'PVC', manufacturer: 'MAN1', price: 30.3, per: 'Each' },

  { id: '10', description: 'Elbow', catalogueNumber: 'CAT10', size: '2"', isImperial: true, finish: 'Iron', manufacturer: 'MAN2', price: 10.1, per: 'Each' },
  { id: '11', description: 'Elbow', catalogueNumber: 'CAT11', size: '4"', isImperial: true, finish: 'Iron', manufacturer: 'MAN2', price: 20.2, per: 'Each' },
  { id: '12', description: 'Elbow', catalogueNumber: 'CAT12', size: '8"', isImperial: true, finish: 'Iron', manufacturer: 'MAN2', price: 30.3, per: 'Each' },
]

export const mockManufacturerData: MockManufacturerData[] = [
  { id: 'MAN1', name: 'Plastic manufacturer' },
  { id: 'MAN2', name: 'Metal manufacturer' },
]
