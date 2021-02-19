import { AssemblyComponent } from '@hcworkspace/data-models/estimate-models';

export const mockAssemblyContent = [
  {
    id: '42334',
    assemblyName: '30A 480V SERVICE',
    components: <AssemblyComponent[]>[
      {
        componentId: '1234',
        measureType: 'Count',
        quantity: 1,
      },
      {
        componentId: '9999',
        measureType: 'Count',
        quantity: 4,
      },
      {
        componentId: '8888',
        measureType: 'Count',
        quantity: 3,
      },
      {
        componentId: '6666',
        measureType: 'Count',
        quantity: 7,
      },
      {
        componentId: '5555',
        measureType: 'Count',
        quantity: 6,
      },
    ],
  },
  {
    id: '42335',
    assemblyName: '60A 480V SERVICE',
    components: <AssemblyComponent[]>[
      {
        componentId: '4567',
        measureType: 'Count',
        quantity: 2,
      },
    ],
  },
  {
    id: '42336',
    assemblyName: '100A 480V SERVICE',
    components: [
      {
        componentId: '8910',
        measureType: 'Length',
        quantity: 10,
      },
    ],
  },
  {
    id: '42337',
    assemblyName: '200A 480V SERVICE',
    components: <AssemblyComponent[]>[
      {
        componentId: '0101',
        measureType: 'Count',
        quantity: 8,
      },
    ],
  },
  {
    id: '42338',
    assemblyName: '400A 480V SERVICE',
    components: [
      {
        componentId: '4444',
        measureType: 'Count',
        quantity: 5,
      },
    ],
  },
];
