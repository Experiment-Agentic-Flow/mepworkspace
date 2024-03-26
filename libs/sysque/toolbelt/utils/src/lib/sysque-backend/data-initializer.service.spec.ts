/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DataInitializerService } from './data-initializer.service';
import { toolGroupsData } from '../../../../data-access/src/lib/domain/data/tool-items.data';
import { systemSpecification } from '../../../../data-access/src/lib/domain/data/system-spec';
import { HangerSpecification } from '../../../../data-access/src/lib/domain/hanger-specification';
import { of } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';

describe('DataInitializerService', () => {
  let service: DataInitializerService;
  let dotNetRequestMessageService: DotNetRequestMessageService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataInitializerService],
    });
    service = TestBed.inject(DataInitializerService);
    dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    service.InitializeSystemInfo = () => of([]);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should InitializeToolbeltAccordionGroupsFromJson', () => {
    service.InitializeToolbeltAccordionGroupsFromJson().subscribe((data) => {
      expect(data).toEqual(toolGroupsData);
    });
  });

  it('should InitializeSystemInfo', () => {
    service.InitializeSystemInfo().subscribe((data) => {
      expect(data).toEqual([]);
    });
  });

  it('should UpdateSystemInfo', () => {
    service.UpdateSystemInfo().subscribe((data) => {
      expect(data).toEqual([]);
    });
  });

  it('should InitializeHangerSpecificationFromJson', () => {
    service.InitializeHangerSpecificationFromJson().subscribe((data) => {
      expect(data).toEqual(systemSpecification['hangerSpecifications'] as HangerSpecification[]);
    });
  });

  it('should send request and return category list', (done) => {
    service.InitializeCategoryList('').subscribe((data) => {
      expect(data).toEqual(null);
      done();
    });
  });

  it('should send request and return fittings list', (done) => {
    service.InitializeFittingsList('', '').subscribe((data) => {
      expect(data).toEqual(null);
      done();
    });
  });

  it('should send request and return root path', (done) => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.InitializeRootPath();
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetRootPath);
    done();
  });

  it('should send request and return dockable variables', (done) => {
    const systemName = 'selectedSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getHangerAndClearanceValues(systemName);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetHangerAndClearanceValues, [systemName]);
    done();
  });

  it('should send request and return get CircuitList', (done) => {
    const projectName = 'selectedProject';
    const panelName = 'selectedPanel';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getCircuitList(projectName, panelName);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetCircuitList, [projectName, panelName]);
    done();
  });

  it('should send request and return project lsit', (done) => {
    const systemName = 'selectedSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.InitializeProjectList(systemName);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetProjectList);
    done();
  });

  it('should send request and return wirefill spec lsit', (done) => {
    const projectName = 'selectedProject';
    const category = 'selectedCategory';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.InitializeWireList(projectName,category);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetWireSpecList, [projectName,category]);
    done();
  });

  it('should send request and return proces status', (done) => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getProcessStatus();
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetProcessStatus);
    done();
  });

  it('should send request and return system type', (done) => {
    const systemName = 'selectedSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.CheckPanelSystem(systemName);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.CheckPanelSystem, [systemName]);
    done();
  });

  it('should send request and return panel list', (done) => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getDockPanelList();
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetPanelList);
    done();
  });

  it('should send request and return hanger updated', (done) => {
    const systemName = 'selectedSystem';
    const isChecked = true;
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.updateHangerNeeded(systemName, isChecked);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.UpdateIsHangerNeeded, [systemName, isChecked]);
    done();
  });

  it('should send request and return clearance updated', (done) => {
    const systemName = 'selectedSystem';
    const isChecked = true;
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.updateClearance(systemName, isChecked);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.UpdateIsClearance, [systemName, isChecked]);
    done();
  });

  it('should send request and return OnlyFitting updated', (done) => {
    const elementShape = 'elementShape';
    const isChecked = true;
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.updateOnlyFitting(elementShape, isChecked);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.UpdateIsOnlyFitting, [elementShape, isChecked]);
    done();
  });
});
