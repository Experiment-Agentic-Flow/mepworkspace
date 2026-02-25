import { TestBed } from '@angular/core/testing';
import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { MultipleSelectionService } from '../../application-services/multiple-selection.service';
import Connection from '../core/connection';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';

describe('FabricExtensionsActiveSelection', () => {
  let fabricExtensionsActiveSelection: FabricExtensionsActiveSelection;
  let toastService: ToastService;
  let connection: Connection;
  let multipleSelectionService: MultipleSelectionService;

  let canSelectMultipleAnnotationGroupsSubject$: BehaviorSubject<boolean>;

  beforeEach(() => {
    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    canSelectMultipleAnnotationGroupsSubject$ = new BehaviorSubject(false);
    multipleSelectionService = MockService(MultipleSelectionService, {
      canSelectMultipleAnnotationGroups$: canSelectMultipleAnnotationGroupsSubject$,
    });

    fabricExtensionsActiveSelection = TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: Connection, useValue: connection },
        { provide: MultipleSelectionService, useValue: multipleSelectionService },
        { provide: ToastService, useValue: toastService },
      ],
    }).inject(FabricExtensionsActiveSelection);
  });

  let canvas: fabric.MepCanvas;
  beforeEach(() => {
    jest.spyOn(fabric.ActiveSelection.prototype, 'initialize').mockImplementation(function (objects, options) {
      Object.assign(this, options);
      this._objects = [...objects];
    } as any);
    jest.spyOn(fabric.ActiveSelection.prototype, 'addWithUpdate').mockImplementation(function (object) {
      this._objects.push(object);
    } as any);

    canvas = FabricCanvasMock.getCanvas();
  });

  beforeEach(() => {
    fabricExtensionsActiveSelection.initializeExtension();
  });

  describe('prototype.initialize()', () => {
    it('should not include objects that are falsy in selection', () => {
      const activeSelection = new fabric.ActiveSelection([null, undefined], { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(0);
    });

    it('should not include objects that are not selectable in selection', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
        groupId: 'group-id',
        extension: { selectable: false },
      });

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(0);
    });

    it('should not include objects that are not visible in selection', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
        groupId: 'group-id',
        extension: { visible: false },
      });

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(0);
    });

    it('should not include lines in selection', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(3);
      expect(activeSelection._objects.every((x) => x.type === 'circle')).toBe(true);
    });

    it('should initialize with empty array if nothing is selectable', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });

      const activeSelection = new fabric.ActiveSelection([annotations[1], annotations[3]], { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects).toEqual([]);
    });

    it('should only select front most group, if cannot select multiple groups', () => {
      canSelectMultipleAnnotationGroupsSubject$.next(false);

      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
        groupId: 'group-id-back',
      }).concat(AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, { groupId: 'group-id-front' }));

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.selection.onlyPointsFromSameGroup'
      );
      expect(activeSelection._objects.length).toBe(4);
      expect(activeSelection._objects.every((x: any) => x.groupId === 'group-id-front')).toBe(true);
    });

    it('should select all given groups, if can select multiple groups', () => {
      canSelectMultipleAnnotationGroupsSubject$.next(true);

      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
        groupId: 'group-id-back',
      }).concat(AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, { groupId: 'group-id-front' }));

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(7);
    });

    it('should lock movement if any objects are locked', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
        groupId: 'group-id',
        extension: { locked: true },
      });

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(activeSelection.lockMovementX).toBe(true);
      expect(activeSelection.lockMovementY).toBe(true);
    });

    it('should NOT lock movement if NO objects are locked', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
        groupId: 'group-id',
        extension: { locked: false },
      });

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(activeSelection.lockMovementX).toBeFalsy();
      expect(activeSelection.lockMovementY).toBeFalsy();
    });

    it('should not initialize again if base is already initialized', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });

      const activeSelection = new fabric.ActiveSelection([annotations[1], annotations[3]], { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects).toEqual([]);

      fabricExtensionsActiveSelection.initializeExtension();
      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects).toEqual([]);
    });

    describe('if active objects already exist', () => {
      it('should add items from the same group if there are any selectable', () => {
        const backGroup = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id-back' });
        const frontGroup = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, { groupId: 'group-id-front' });
        const annotations = backGroup.concat(frontGroup);
        canvas.getActiveObjects = jest.fn().mockImplementation(() => [backGroup[2]]);

        const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

        expect(canvas.getActiveObjects).toHaveBeenCalledBefore(jest.spyOn(canvas, 'discardActiveObject'));
        expect(activeSelection._objects.length).toBe(3);
        expect(activeSelection._objects.every((x: any) => x.groupId === 'group-id-back')).toBe(true);
      });

      it('should retain existing if there are no selectable objects from the same group', () => {
        const backGroup = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id-back' });
        const frontGroup = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, { groupId: 'group-id-front' });
        canvas.getActiveObjects = jest.fn().mockImplementation(() => [backGroup[2]]);

        const activeSelection = new fabric.ActiveSelection(frontGroup, { canvas });

        expect(canvas.getActiveObjects).toHaveBeenCalledBefore(jest.spyOn(canvas, 'discardActiveObject'));
        expect(toastService.warning).toHaveBeenCalledWith(
          'sharedGraphicalTakeoffFeature.canvas.selection.onlyPointsFromSameGroup'
        );
        expect(activeSelection._objects.length).toBe(1);
        expect(activeSelection._objects.every((x: any) => x.groupId === 'group-id-back')).toBe(true);
      });

      it('should not retain existing line', () => {
        // see scenario of MEPLE-5161 (single click on line, then box-select other circles in the group)
        // see scenario of MEPLE-5235 (double click on line)

        const group = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, { groupId: 'group-id-front' });
        canvas.getActiveObjects = jest.fn().mockImplementation(() => [group[1]]); // line

        const activeSelection = new fabric.ActiveSelection(group, { canvas });

        expect(activeSelection._objects.length).toBe(4);
        expect(activeSelection._objects.every((x) => x.type === 'circle')).toBe(true);
      });
    });

    describe('options', () => {
      it('should not have borders', () => {
        const activeSelection = new fabric.ActiveSelection([], { canvas });
        expect(activeSelection.hasBorders).toBe(false);
      });

      it('should not have controls', () => {
        const activeSelection = new fabric.ActiveSelection([], { canvas });
        expect(activeSelection.hasControls).toBe(false);
      });
    });
  });

  describe('prototype.addWithUpdate()', () => {
    it('should not add line', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });
      const activeSelection = new fabric.ActiveSelection([annotations[0], annotations[2]], { canvas });

      activeSelection.addWithUpdate(annotations[1]);

      expect(toastService.warning).toHaveBeenCalledWith('sharedGraphicalTakeoffFeature.canvas.selection.onlyPoints');
      expect(activeSelection._objects.length).toBe(2);
      expect(activeSelection._objects[0]).toBe(annotations[0]);
      expect(activeSelection._objects[1]).toBe(annotations[2]);
    });

    it('should not add from the different group, if it cannot do so', () => {
      canSelectMultipleAnnotationGroupsSubject$.next(false);

      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id-back' });
      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      const annotationToAdd = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, {
        groupId: 'group-id-front',
      })[0];
      activeSelection.addWithUpdate(annotationToAdd);

      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.selection.onlyPointsFromSameGroup'
      );
      expect(activeSelection._objects.length).toBe(3);
    });

    it('should add from the different group, if it can do so', () => {
      canSelectMultipleAnnotationGroupsSubject$.next(true);

      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id-back' });
      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      const annotationToAdd = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, {
        groupId: 'group-id-front',
      })[0];
      activeSelection.addWithUpdate(annotationToAdd);

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(4);
    });

    it('should add from the same group', () => {
      const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(4, { groupId: 'group-id' });
      const activeSelection = new fabric.ActiveSelection([annotations[0], annotations[2]], { canvas });

      activeSelection.addWithUpdate(annotations[4]);

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(3);
      expect(activeSelection._objects[0]).toBe(annotations[0]);
      expect(activeSelection._objects[1]).toBe(annotations[2]);
      expect(activeSelection._objects[2]).toBe(annotations[4]);
    });
  });

  describe('prototype.containsPoint()', () => {
    it('should return true if it contains a selected circle', () => {
      const group = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });
      const point = new fabric.Point(10, 20);

      canvas.searchPossibleTarget = jest.fn().mockImplementation((possibleTarget, pointer) => {
        // second circle is a target
        return possibleTarget === group[2] && pointer === point;
      });

      const activeSelection = new fabric.ActiveSelection([group[0], group[2]], { canvas });

      const result = activeSelection.containsPoint(point);

      expect(result).toBe(true);
    });

    it('should return true if it contains line between selected circles', () => {
      const group = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });
      const point = new fabric.Point(10, 20);

      connection.isLineFullyConnectedToObjects = jest.fn().mockImplementation((line, objects: any[]) => {
        // first line is connected
        return line === group[1] && objects.includes(group[0]) && objects.includes(group[2]);
      });
      canvas.searchPossibleTarget = jest.fn().mockImplementation((possibleTarget, pointer) => {
        // first line is a target
        return possibleTarget === group[1] && pointer === point;
      });
      canvas.getObjects = jest.fn().mockImplementation((type) => {
        // lines are returned
        return (type === AnnotationType.line && [group[1], group[3]]) || [];
      });

      const activeSelection = new fabric.ActiveSelection([group[0], group[2]], { canvas });

      const result = activeSelection.containsPoint(point);

      expect(result).toBe(true);
    });

    it('should return false if it contains line, but the line is not between selected circles', () => {
      const group = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });
      const point = new fabric.Point(10, 20);

      connection.isLineFullyConnectedToObjects = jest.fn().mockImplementation((line, objects: any[]) => {
        // no line is between selected circles
        return false;
      });
      canvas.searchPossibleTarget = jest.fn().mockImplementation((possibleTarget, pointer) => {
        // second line is a target, but it should not matter because it is not connected
        return possibleTarget === group[3] && pointer === point;
      });
      canvas.getObjects = jest.fn().mockImplementation((type) => {
        // lines are returned
        return (type === AnnotationType.line && [group[1], group[3]]) || [];
      });

      const activeSelection = new fabric.ActiveSelection([group[0], group[2]], { canvas });

      const result = activeSelection.containsPoint(point);

      expect(result).toBe(false);
    });

    it('should return false if it contains no lines and no circles', () => {
      const group = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { groupId: 'group-id' });
      const point = new fabric.Point(10, 20);

      connection.isLineFullyConnectedToObjects = jest.fn().mockImplementation((line, objects: any[]) => {
        // first line is connected, but it should not matter because it is not a target
        return line === group[1] && objects.includes(group[0]) && objects.includes(group[2]);
      });
      canvas.searchPossibleTarget = jest.fn().mockImplementation((possibleTarget, pointer) => {
        // nothing is a target
        return false;
      });
      canvas.getObjects = jest.fn().mockImplementation((type) => {
        // lines are returned
        return (type === AnnotationType.line && [group[1], group[3]]) || [];
      });

      const activeSelection = new fabric.ActiveSelection([group[0], group[2]], { canvas });

      const result = activeSelection.containsPoint(point);

      expect(result).toBe(false);
    });
  });
});
