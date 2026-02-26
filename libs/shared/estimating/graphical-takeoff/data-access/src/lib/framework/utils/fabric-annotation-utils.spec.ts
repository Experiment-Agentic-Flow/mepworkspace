import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { FabricAnnotationUtils } from './fabric-annotation-utils';
import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('FabricAnnotationUtils', () => {
  let annotationsApi: AnnotationsApi;
  let fabricAnnotationConverter: FabricAnnotationConverter;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      setCurrentAnnotationGroup: jest.fn(),
      resetCurrentAnnotationGroup: jest.fn(),
    });

    fabricAnnotationConverter = MockService(FabricAnnotationConverter, {
      toAnnotationGroups: jest.fn().mockImplementation(() => []),
    });

    TestBed.configureTestingModule({
      providers: [
        FabricAnnotationConverter,
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
      ],
    });
  });

  describe('setCurrentAnnotationGroup', () => {
    it('it should set current annotation group if objects are provided', () => {
      const objects = [{ id: 'test-annotation-id1' }, { id: 'test-annotation-id2' }] as FabricAnnotation[];
      const group = { id: 'test-group-id' } as AnnotationGroup;
      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockImplementation((objectsToConvert) => {
        if (objectsToConvert === objects) {
          return [group];
        }
        return [];
      });

      TestBed.inject(FabricAnnotationUtils).setCurrentAnnotationGroup(objects);

      expect(annotationsApi.setCurrentAnnotationGroup).toHaveBeenCalledWith(group);
      expect(annotationsApi.resetCurrentAnnotationGroup).not.toHaveBeenCalled();
    });

    it('should reset current annotation group if no objects are provided', () => {
      TestBed.inject(FabricAnnotationUtils).setCurrentAnnotationGroup([]);

      expect(annotationsApi.resetCurrentAnnotationGroup).toHaveBeenCalled();
      expect(annotationsApi.setCurrentAnnotationGroup).not.toHaveBeenCalled();
      expect(fabricAnnotationConverter.toAnnotationGroups).not.toHaveBeenCalled();
    });
  });
});
