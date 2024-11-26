/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { SystemOperationsService } from './system-operations.service';
import { sendPopupRoutingAction } from '../../+state/toolbelt.actions';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

describe('SystemOperationsService', () => {
  let service: SystemOperationsService;
  let storeMock: Partial<Store>;

  beforeEach(() => {
    storeMock = {
      dispatch: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        SystemOperationsService,
        { provide: Store, useValue: storeMock },
      ],
    });

    service = TestBed.inject(SystemOperationsService);
  });

  describe('openDialog', () => {
    it('should dispatch sendPopupRoutingAction with correct parameters', () => {
      const route = '/test-route';
      const width = 800;
      const height = 600;

      service.openDialog(route, width, height);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        sendPopupRoutingAction({ route, width, height })
      );
    });
  });

  describe('createSystem', () => {
    it('should set stateSystemInfo and selectedSystem correctly', () => {
      const systemList: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const dockedState: SysqueElectricalState = new SysqueElectricalState();
      dockedState.systemList = systemList;
      dockedState.selectedSystem = '';

      const stateSystemInfo = of<SystemInfo[]>([]);

      service.createSystem(stateSystemInfo, dockedState);

      expect(dockedState.systemList).toBe(systemList);
      expect(dockedState.selectedSystem).toBe('System2');
    });
  });

  describe('renameSystem', () => {
    it('should update selectedSystem when names differ', () => {
      const initialSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const updatedSystems: SystemInfo[] = [
        {
          name: 'System1Renamed',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const dockedState: SysqueElectricalState = new SysqueElectricalState();
      dockedState.systemList = updatedSystems;
      dockedState.selectedSystem = '';

      const stateSystemInfo = of(initialSystems);

      service.renameSystem(stateSystemInfo, dockedState);

      expect(dockedState.selectedSystem).toBe('System1Renamed');
    });

    it('should not update selectedSystem when names are the same', () => {
      const initialSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const dockedState: SysqueElectricalState = new SysqueElectricalState();
      dockedState.systemList = [...initialSystems];
      dockedState.selectedSystem = '';

      const stateSystemInfo = of(initialSystems);

      service.renameSystem(stateSystemInfo, dockedState);

      expect(dockedState.selectedSystem).toBe('');
    });
  });

  describe('deleteSystem', () => {
    it('should update selectedSystem when first system is deleted', () => {
      const initialSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const updatedSystems: SystemInfo[] = [
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const dockedState: SysqueElectricalState = new SysqueElectricalState();
      dockedState.systemList = updatedSystems;
      dockedState.selectedSystem = '';

      const stateSystemInfo = of(initialSystems);

      service.deleteSystem(stateSystemInfo, dockedState);

      expect(dockedState.selectedSystem).toBe('System2');
    });

    it('should update selectedSystem when last system is deleted', () => {
      const initialSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const updatedSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
      ];
      const dockedState: SysqueElectricalState = new SysqueElectricalState();
      dockedState.systemList = updatedSystems;
      dockedState.selectedSystem = '';

      const stateSystemInfo = of(initialSystems);

      service.deleteSystem(stateSystemInfo, dockedState);

      expect(dockedState.selectedSystem).toBe('System1');
    });

    it('should update selectedSystem when a middle system is deleted', () => {
      const initialSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
        {
          name: 'System3',
          unitType: 'TypeC',
          id: '3',
          inVisibility: 'Visible',
          systemShape: 'Shape3',
          isHangerEnabled: true,
          isClearance: false,
        },
      ];
      const updatedSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System3',
          unitType: 'TypeC',
          id: '3',
          inVisibility: 'Visible',
          systemShape: 'Shape3',
          isHangerEnabled: true,
          isClearance: false,
        },
      ];
      const dockedState: SysqueElectricalState = new SysqueElectricalState();
      dockedState.systemList = updatedSystems;
      dockedState.selectedSystem = '';

      const stateSystemInfo = of(initialSystems);

      service.deleteSystem(stateSystemInfo, dockedState);

      expect(dockedState.selectedSystem).toBe('System1');
    });

    it('should not update selectedSystem if no changes', () => {
      const initialSystems: SystemInfo[] = [
        {
          name: 'System1',
          unitType: 'TypeA',
          id: '1',
          inVisibility: 'Visible',
          systemShape: 'Shape1',
          isHangerEnabled: true,
          isClearance: false,
        },
        {
          name: 'System2',
          unitType: 'TypeB',
          id: '2',
          inVisibility: 'Hidden',
          systemShape: 'Shape2',
          isHangerEnabled: false,
          isClearance: true,
        },
      ];
      const dockedState: SysqueElectricalState = new SysqueElectricalState();
      dockedState.systemList = [...initialSystems];
      dockedState.selectedSystem = 'System1';

      const stateSystemInfo = of(initialSystems);

      service.deleteSystem(stateSystemInfo, dockedState);

      expect(dockedState.selectedSystem).toBe('System1');
    });
  });
});