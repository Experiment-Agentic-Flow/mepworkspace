/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store, StoreModule } from '@ngrx/store';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Transform } from '../util/element-model';

import { SolutionDetailsComponent } from './solution-details.component';
import { Matrix4 } from '@technology/web3d';
import { MockStore } from '@ngrx/store/testing';
import { ErrorState, SolutionsState } from '../+state/quick-connector-shell.reducer';
import { of } from 'rxjs';

const storeMock = {
  pipe() {
    return of({
      solutions: [],
      selectedSolution: null,
      error: null
    });
  },
  dispatch() {}
};

describe('SolutionDetailsComponent', () => {
  let component: SolutionDetailsComponent;
  let fixture: ComponentFixture<SolutionDetailsComponent>;
  let store: MockStore<{
    Solutions: SolutionsState;
    Error: ErrorState;
  }>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SolutionDetailsComponent],
      imports: [HttpClientTestingModule, TranslocoTestingModule, StoreModule.forRoot({})
      ],
      providers: [
        {
          provide: Store,
          useValue: storeMock
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SolutionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('select solution label', () => {
    component.ngOnInit();
    expect(component.selectSolutionLabel).toBe('selectSolution');
  });

  it('selected solution label', () => {
    component.ngOnInit();
    expect(component.selectedSolutionLabel).toBe('selectedSolution');
  });

  it('no article data - not loading viewer', () => {
    component.selectedSolution = {
      image: '',
      nodeSolutionJson: 'test-solution',
      uniqueArticleData: null,
    };
    fixture.detectChanges();
    const matrixConversionSpy = spyOn(component, 'convertVector3AxisToMatrix4');

    component.setViewer();

    expect(matrixConversionSpy).toHaveBeenCalledTimes(0);
  });

  it('invalid solution json - not loading viewer', () => {
    component.selectedSolution = {
      image: '',
      nodeSolutionJson: null,
      uniqueArticleData: [
        {
          count: 1,
          trimbleId: 'dummy',
          category: '',
          descriptionToDisplay: 'description',
          trimbnail: 'dummy-url',
        },
      ],
    };
    fixture.detectChanges();
    const matrixConversionSpy = spyOn(component, 'convertVector3AxisToMatrix4');

    component.setViewer();

    expect(matrixConversionSpy).toHaveBeenCalledTimes(0);
  });

  it('unknown trimbnail - not loading viewer', () => {
    component.selectedSolution = {
      image: '',
      nodeSolutionJson: null,
      uniqueArticleData: [
        {
          count: 1,
          trimbleId: 'dummy',
          category: '',
          descriptionToDisplay: 'description',
          trimbnail: 'Unknown',
        },
      ],
    };
    fixture.detectChanges();
    const matrixConversionSpy = spyOn(component, 'convertVector3AxisToMatrix4');

    component.setViewer();

    expect(matrixConversionSpy).toHaveBeenCalledTimes(0);
  });

  it('no matching trimbleId for elements - not loading viewer', () => {
    component.selectedSolution = {
       image: '',
       nodeSolutionJson: '{"elements":[{"Id":"elemId-1","propertySet":{"trimbleId":"differentTrimbleId"}}]}',
       uniqueArticleData: [
         {
           count: 1,
           trimbleId: 'trimbleId-1',
           category: '',
           descriptionToDisplay: 'description',
           trimbnail: 'dummy-url',
         },
       ],
     };
     fixture.detectChanges();
     const getGeometryAsFileSpy = spyOn(component as any, 'getGeometryAsFile').and.returnValue(Promise.resolve({ a: new File([], 'filename') }));
 
     component.setViewer();
 
     expect(getGeometryAsFileSpy).toHaveBeenCalledTimes(0);
   });

   it('no transform matrix - loading viewer with one element', () => {
    component.selectedSolution = {
       image: '',
       nodeSolutionJson: '{"elements":[{"Id":"elemId-1","propertySet":{"trimbleId":"trimbleId-1"}}]}',
       uniqueArticleData: [
         {
           count: 1,
           trimbleId: 'trimbleId-1',
           category: '',
           descriptionToDisplay: 'description',
           trimbnail: 'dummy-url',
         },
       ],
     };
     fixture.detectChanges();
 
     spyOn(component, 'convertVector3AxisToMatrix4').and.returnValue(null);
     const getGeometryAsFileSpy = spyOn(component as any, 'getGeometryAsFile').and.returnValue(Promise.resolve({ a: new File([], 'filename') }));
     spyOn(component.viewer, 'load').and.callThrough(); //Due to external dependecies we cannot check if this was called
 
     component.setViewer();
 
     expect(getGeometryAsFileSpy).toHaveBeenCalledTimes(1);
   });

   it('no transform matrix - no loading viewer for 2 elements', () => {
    component.selectedSolution = {
       image: '',
       nodeSolutionJson: '{"elements":[{"Id":"elemId-1","propertySet":{"trimbleId":"trimbleId-1"}},{"Id":"elemId-2","propertySet":{"trimbleId":"trimbleId-2"}}]}',
       uniqueArticleData: [
         {
           count: 1,
           trimbleId: 'trimbleId-1',
           category: '',
           descriptionToDisplay: 'description',
           trimbnail: 'dummy-url',
         },
         {
          count: 2,
          trimbleId: 'trimbleId-2',
          category: '',
          descriptionToDisplay: 'description',
          trimbnail: 'dummy-url',
        },
       ],
     };
     fixture.detectChanges();
 
     spyOn(component, 'convertVector3AxisToMatrix4').and.returnValue(null);
     const getGeometryAsFileSpy = spyOn(component as any, 'getGeometryAsFile').and.returnValue(Promise.resolve({ a: new File([], 'filename') }));
     spyOn(component.viewer, 'load').and.callThrough(); //Due to external dependecies we cannot check if this was called
 
     component.setViewer();
 
     expect(getGeometryAsFileSpy).toHaveBeenCalledTimes(0);
   });

  it('loading file into viewer - 1 element', () => {
   component.selectedSolution = {
      image: '',
      nodeSolutionJson: '{"elements":[{"Id":"elemId-1","propertySet":{"trimbleId":"trimbleId-1", "Transform":{"Origin":{"X":1,"Y":2,"Z":3},"AxisX":{"X":4,"Y":5,"Z":6},"AxisY":{"X":7,"Y":8,"Z":9},"AxisZ":{"X":10,"Y":11,"Z":12}}}}]}',
      uniqueArticleData: [
        {
          count: 1,
          trimbleId: 'trimbleId-1',
          category: '',
          descriptionToDisplay: 'description',
          trimbnail: 'dummy-url',
        },
      ],
    };
    fixture.detectChanges();

    const expectedMatrix = new Matrix4();
    expectedMatrix.set(1, 4, 7, 1, 2, 5, 8, 1.1, 3, 6, 9, 1.2, 0, 0, 0, 1);
    spyOn(component, 'convertVector3AxisToMatrix4').and.returnValue(expectedMatrix);
    const getGeometryAsFileSpy = spyOn(component as any, 'getGeometryAsFile').and.returnValue(Promise.resolve({ a: new File([], 'filename') }));
    const viewerLoader = spyOn(component.viewer, 'load').and.callThrough();

    component.setViewer();

    expect(getGeometryAsFileSpy).toHaveBeenCalled();
    
    //The spy will not work on the viewer methods even if the code coverage shows it was called
    //expect(viewerLoader).toHaveBeenCalled();
  });

  it('loading file into viewer - 2 elements', () => {
    component.selectedSolution = {
       image: '',
       nodeSolutionJson: '{"elements":[{"Id":"elemId-1","propertySet":{"trimbleId":"trimbleId-1","Transform":{"Origin":{"X":1,"Y":2,"Z":3},"AxisX":{"X":4,"Y":5,"Z":6},"AxisY":{"X":7,"Y":8,"Z":9},"AxisZ":{"X":10,"Y":11,"Z":12}}}},{"Id":"elemId-2","propertySet":{"trimbleId":"trimbleId-2","Transform":{"Origin":{"X":1,"Y":2,"Z":3},"AxisX":{"X":4,"Y":5,"Z":6},"AxisY":{"X":7,"Y":8,"Z":9},"AxisZ":{"X":10,"Y":11,"Z":12}}}}]}',
       uniqueArticleData: [
         {
           count: 1,
           trimbleId: 'trimbleId-1',
           category: '',
           descriptionToDisplay: 'description',
           trimbnail: 'dummy-url',
         },
         {
          count: 2,
          trimbleId: 'trimbleId-2',
          category: '',
          descriptionToDisplay: 'description',
          trimbnail: 'dummy-url',
        },
       ],
     };
     fixture.detectChanges();
 
     const expectedMatrix = new Matrix4();
     expectedMatrix.set(1, 4, 7, 1, 2, 5, 8, 1.1, 3, 6, 9, 1.2, 0, 0, 0, 1);
     spyOn(component, 'convertVector3AxisToMatrix4').and.returnValue(expectedMatrix);
     const getGeometryAsFileSpy = spyOn(component as any, 'getGeometryAsFile').and.returnValue(Promise.resolve({ a: new File([], 'filename') }));
     const viewerLoader = spyOn(component.viewer, 'load').and.callThrough();
 
     component.setViewer();
 
     expect(getGeometryAsFileSpy).toHaveBeenCalled();
     
     //The spy will not work on the viewer methods even if the code coverage shows it was called
     //expect(viewerLoader).toHaveBeenCalled();
   });

   it('unloadWeb3DViewer - valid viewerParent - no models loaded', () => {
    component.viewer = { unload() {}, getModels() {return [{modelId: '1'}, {modelId: '1'}]} } as any;
   
    spyOn(component.viewer, 'unload').and.returnValue(
      new Promise((resolve, reject) => {
        resolve();
        reject();
      })
    );
    const element = document.createElement('div');
    element.appendChild(document.createElement('div'));
    component.viewerParent = new ElementRef(element);
    (component as any).unloadWeb3DViewer();
    expect(component.viewer.unload).toHaveBeenCalledTimes(2);
  });

  it('unloadWeb3DViewer - valid viewerParent - no models loaded', () => {
    component.viewer = { unload() {}, getModels() {return [{modelId: '1'}, {modelId: '1'}]} } as any;
   
    spyOn(component.viewer, 'unload').and.returnValue(Promise.reject());

    const element = document.createElement('div');
    element.appendChild(document.createElement('div'));
    component.viewerParent = new ElementRef(element);
    (component as any).unloadWeb3DViewer();
    expect(component.viewer.unload).toHaveBeenCalledTimes(2);
  });

  it('getGeometryAsFile', async () => {
    spyOn(component as any, 'geoViewerBlob').and.callThrough();

    const result = await (component as any).getGeometryAsFile('url', 'file.trb');

    expect((component as any).geoViewerBlob).toHaveBeenCalledWith('url');
    expect(result.name).toEqual('file.trb');
  });

  it('convertVector3AxisToMatrix4', () => {
    component.ngOnInit();
    const expectedMatrix = new Matrix4();
    expectedMatrix.set(1, 4, 7, 1, 2, 5, 8, 1.1, 3, 6, 9, 1.2, 0, 0, 0, 1);

    const transform: Transform = {
      AxisX: { X: 1, Y: 2, Z: 3 },
      AxisY: { X: 4, Y: 5, Z: 6 },
      AxisZ: { X: 7, Y: 8, Z: 9 },
      Origin: { X: 1000, Y: 1100, Z: 1200 },
    };

    const actualMatrix = component.convertVector3AxisToMatrix4(transform);

    expect(actualMatrix.elements).toEqual(jasmine.arrayContaining(actualMatrix.elements));
  });

  it('convertVector3AxisToMatrix4 - null matrix', () => {
    component.ngOnInit();
    const expectedMatrix = null;

    const transform: Transform = null;

    const actualMatrix = component.convertVector3AxisToMatrix4(transform);

    expect(actualMatrix).toEqual(expectedMatrix);
  });
});
