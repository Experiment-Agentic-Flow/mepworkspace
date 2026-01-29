import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BillOfMaterials } from '@hcworkspace/fabui/viewer3D/models';
import {  Observable, of } from 'rxjs';



// Mock data
const MOCK_BILL_OF_MATERIALS: BillOfMaterials[] = [
  {
    id: '1',
    name: 'Commercial HVAC System - Building A',
    description: 'BOM-2024-001',
    sequence: '001',
    suffix: 'A',
    number: 'HVAC-001',
    company: 'ABC Mechanical Inc.',
    projectPhoto: 'https://via.placeholder.com/150',
    assignedShop: 'Shop 1 - North'
  },
  {
    id: '2',
    name: 'Electrical Distribution Panel',
    description: 'BOM-2024-002',
    sequence: '002',
    suffix: 'B',
    number: 'ELEC-002',
    company: 'XYZ Electric Co.',
    projectPhoto: 'https://via.placeholder.com/150',
    assignedShop: 'Shop 2 - South'
  },
  {
    id: '3',
    name: 'Plumbing System - Residential Complex',
    description: 'BOM-2024-003',
    sequence: '003',
    suffix: 'C',
    number: 'PLUMB-003',
    company: 'Premier Plumbing LLC',
    projectPhoto: 'https://via.placeholder.com/150',
    assignedShop: 'Shop 1 - North'
  },
  {
    id: '4',
    name: 'Fire Suppression System',
    description: 'BOM-2024-004',
    sequence: '004',
    suffix: 'D',
    number: 'FIRE-004',
    company: 'Safety First Fire Systems',
    projectPhoto: 'https://via.placeholder.com/150',
    assignedShop: 'Shop 3 - East'
  },
  {
    id: '5',
    name: 'Industrial Ventilation System',
    description: 'BOM-2024-005',
    sequence: '005',
    suffix: 'E',
    number: 'VENT-005',
    company: 'AirFlow Solutions Inc.',
    projectPhoto: 'https://via.placeholder.com/150',
    assignedShop: 'Shop 2 - South'
  },
];

@Injectable({ providedIn: 'root' })

export class Viewer3DService {
  constructor(private httpClient: HttpClient) {}

  getBillOfMaterials(): Observable<BillOfMaterials[]> {

    return of(MOCK_BILL_OF_MATERIALS);
    // Original HTTP call commented out for future use
    /*
    const searchParams = {
      pagination: {
        page: page,
        pageSize: pageSize,
        sortBy: 'name',
        sortOrder: 'asc',
      },
    };
    return this.httpClient.post<any>(`${environment.corsaURI}/bill-of-materials/search`, searchParams).pipe(
      map((result) => {
        const pagination = result.pagination;
        return {
          billOfMaterials: result.billOfMaterials as BillOfMaterials[],
          totalCount: pagination.totalCount,
          stats: result.stats || {
            totalActiveProjects: 0,
            totalAvgCompletion: 0,
          },
        };
      })
    );
    */
  }
}
