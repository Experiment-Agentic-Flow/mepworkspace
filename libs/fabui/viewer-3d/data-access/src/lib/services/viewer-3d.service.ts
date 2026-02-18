import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { delay, map, Observable, of } from 'rxjs';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';

// Mock data
const MOCK_BILL_OF_MATERIALS: BOMItem[] = [
  {
    id: '1',
    partNumber: 'HVAC-001',
    name: 'Commercial HVAC System - Building A',
    category: 'Equipment',
    quantity: 1,
    totalWeight: 450.5,
    status: 'approved',
    weight: 450.5,
  },
  {
    id: '2',
    partNumber: 'ELEC-002',
    name: 'Electrical Distribution Panel',
    category: 'Electrical',
    quantity: 2,
    totalWeight: 150.0,
    status: 'validated',
    weight: 75.0,
  },
  {
    id: '3',
    partNumber: 'PLUMB-003',
    name: 'Copper Pipe Assembly',
    category: 'Pipe',
    quantity: 25,
    length: 20,
    totalWeight: 312.5,
    status: 'pending',
    weight: 12.5,
    size: '2 inch',
  },
  {
    id: '4',
    partNumber: 'FIRE-004',
    name: 'Fire Suppression System',
    category: 'Equipment',
    quantity: 1,
    totalWeight: 280.0,
    status: 'fabricated',
    weight: 280.0,
  },
  {
    id: '5',
    partNumber: 'VENT-005',
    name: 'Industrial Ventilation Ductwork',
    category: 'Ductwork',
    quantity: 12,
    length: 15,
    totalWeight: 420.0,
    status: 'shipped',
    weight: 35.0,
    size: '18 inch x 12 inch',
  },
  {
    id: '6',
    partNumber: 'FITTING-006',
    name: 'Threaded Pipe Fitting',
    category: 'Fitting',
    quantity: 50,
    totalWeight: 75.5,
    status: 'approved',
    weight: 1.51,
  },
  {
    id: '7',
    partNumber: 'VALVE-007',
    name: 'Ball Valve Assembly',
    category: 'Valve',
    quantity: 8,
    totalWeight: 96.0,
    status: 'installed',
    weight: 12.0,
  },
  {
    id: '8',
    partNumber: 'VENT-008',
    name: 'Industrial Ventilation Ductwork',
    category: 'Ductwork',
    quantity: 12,
    length: 15,
    totalWeight: 420.0,
    status: 'shipped',
    weight: 35.0,
    size: '18 inch x 12 inch',
  },
  {
    id: '9',
    partNumber: 'FITTING-009',
    name: 'Threaded Pipe Fitting',
    category: 'Fitting',
    quantity: 50,
    totalWeight: 75.5,
    status: 'approved',
    weight: 1.51,
  },
  {
    id: '10',
    partNumber: 'VALVE-010',
    name: 'Ball Valve Assembly',
    category: 'Valve',
    quantity: 8,
    totalWeight: 96.0,
    status: 'installed',
    weight: 12.0,
  },
];

@Injectable({ providedIn: 'root' })
export class Viewer3DService {
  private readonly API_SERVICE_BASE_URI = inject(API_SERVICE_BASE_URI);

  constructor(private httpClient: HttpClient) {}

  getBillOfMaterials(): Observable<BOMItem[]> {
    // TODO: Drop after development...
    if (confirm('Simulate API error?\nClick "OK" to simulate an error, or "Cancel" to return mock data.')) {
      const searchParams = {
        search: {
          keyword: 'noSuchField',
          fields: [],
        },
      };
      return this.httpClient
        .post<any>(`${this.API_SERVICE_BASE_URI}/bom/search`, searchParams)
        .pipe(map((_) => []));
    }
    return of(MOCK_BILL_OF_MATERIALS).pipe(delay(3000));
  }
}
