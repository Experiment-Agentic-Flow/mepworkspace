export interface MockProductData {
  id: string;
  description: string;
  size: string;
  isImperial: boolean;
  material: string;
  manufacturer: string;
}

export interface MockManufacturerData {
  id: string;
  name: string;
}

export const mockProductData: MockProductData[] = [
  { id: '1', description: 'Pipe', size: '2"', isImperial: true, material: 'PVC', manufacturer: 'MAN1' },
  { id: '1', description: 'Pipe', size: '4"', isImperial: true, material: 'PVC', manufacturer: 'MAN1' },
  { id: '1', description: 'Pipe', size: '8"', isImperial: true, material: 'PVC', manufacturer: 'MAN1' },

  { id: '1', description: 'Pipe', size: '2"', isImperial: true, material: 'Iron', manufacturer: 'MAN2' },
  { id: '1', description: 'Pipe', size: '4"', isImperial: true, material: 'Iron', manufacturer: 'MAN2' },
  { id: '1', description: 'Pipe', size: '8"', isImperial: true, material: 'Iron', manufacturer: 'MAN2' },

  { id: '1', description: 'Elbow', size: '2"', isImperial: true, material: 'PVC', manufacturer: 'MAN1' },
  { id: '1', description: 'Elbow', size: '4"', isImperial: true, material: 'PVC', manufacturer: 'MAN1' },
  { id: '1', description: 'Elbow', size: '8"', isImperial: true, material: 'PVC', manufacturer: 'MAN1' },

  { id: '1', description: 'Elbow', size: '2"', isImperial: true, material: 'Iron', manufacturer: 'MAN2' },
  { id: '1', description: 'Elbow', size: '4"', isImperial: true, material: 'Iron', manufacturer: 'MAN2' },
  { id: '1', description: 'Elbow', size: '8"', isImperial: true, material: 'Iron', manufacturer: 'MAN2' },
]

export const mockManufacturerData: MockManufacturerData[] = [
  { id: 'MAN1', name: 'Plastic manufacturer' },
  { id: 'MAN2', name: 'Metal manufacturer' },
]