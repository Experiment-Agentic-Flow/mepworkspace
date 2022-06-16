import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';

describe('FabricExtensionsActiveSelection', () => {
  let fabricExtensionsActiveSelection: FabricExtensionsActiveSelection;
  let toastService: ToastService;

  beforeEach(() => {
    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    fabricExtensionsActiveSelection = TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: ToastService,
          useValue: toastService,
        },
      ],
    }).inject(FabricExtensionsActiveSelection);
  });

  let canvas: fabric.AnnotationCanvas;
  beforeEach(() => {
    spyOn(fabric.ActiveSelection.prototype, 'initialize').and.callFake(function (objects, options) {
      Object.assign(this, options);
      this._objects = [...objects];
    } as any);
    spyOn(fabric.ActiveSelection.prototype, 'addWithUpdate').and.callFake(function (object) {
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
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id', {
        selectable: false,
      });

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(0);
    });

    it('should not include objects that are not visible in selection', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id', { visible: false });

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(0);
    });

    it('should not include lines in selection', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id');

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(3);
      expect(activeSelection._objects.every((x) => x.type === 'circle')).toBe(true);
    });

    it('should initialize with empty array if nothing is selectable', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id');

      const activeSelection = new fabric.ActiveSelection([annotations[1], annotations[3]], { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects).toEqual([]);
    });

    it('should only select front most group', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects
        .connectedLine(3, 'group-id-back')
        .concat(AnnotationsHelper.generateAnnotationObjects.connectedLine(4, 'group-id-front'));

      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      expect(toastService.warning).toHaveBeenCalledWith('en.canvas.selection.onlyPointsFromSameGroup');
      expect(activeSelection._objects.length).toBe(4);
      expect(activeSelection._objects.every((x: any) => x.groupId === 'group-id-front')).toBe(true);
    });

    it('should not initialize again if base is already initialized', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id');

      const activeSelection = new fabric.ActiveSelection([annotations[1], annotations[3]], { canvas });

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects).toEqual([]);

      fabricExtensionsActiveSelection.initializeExtension();
      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects).toEqual([]);
    });

    describe('if active objects already exist', () => {
      it('should add items from the same group if there are any selectable', () => {
        const backGroup = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id-back');
        const frontGroup = AnnotationsHelper.generateAnnotationObjects.connectedLine(4, 'group-id-front');
        const annotations = backGroup.concat(frontGroup);
        (canvas.getActiveObjects as jasmine.Spy).and.callFake(() => [backGroup[2]]);

        const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

        expect(canvas.getActiveObjects).toHaveBeenCalledBefore(canvas.discardActiveObject as jasmine.Spy);
        expect(activeSelection._objects.length).toBe(3);
        expect(activeSelection._objects.every((x: any) => x.groupId === 'group-id-back')).toBe(true);
      });

      it('should retain existing if there are no selectable objects from the same group', () => {
        const backGroup = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id-back');
        const frontGroup = AnnotationsHelper.generateAnnotationObjects.connectedLine(4, 'group-id-front');
        (canvas.getActiveObjects as jasmine.Spy).and.callFake(() => [backGroup[2]]);

        const activeSelection = new fabric.ActiveSelection(frontGroup, { canvas });

        expect(canvas.getActiveObjects).toHaveBeenCalledBefore(canvas.discardActiveObject as jasmine.Spy);
        expect(toastService.warning).toHaveBeenCalledWith('en.canvas.selection.onlyPointsFromSameGroup');
        expect(activeSelection._objects.length).toBe(1);
        expect(activeSelection._objects.every((x: any) => x.groupId === 'group-id-back')).toBe(true);
      });

      it('should not retain existing line', () => {
        // see scenario of MEPLE-5161 (single click on line, then box-select other circles in the group)
        // see scenario of MEPLE-5235 (double click on line)

        const group = AnnotationsHelper.generateAnnotationObjects.connectedLine(4, 'group-id-front');
        (canvas.getActiveObjects as jasmine.Spy).and.callFake(() => [group[1]]); // line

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
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id');
      const activeSelection = new fabric.ActiveSelection([annotations[0], annotations[2]], { canvas });

      activeSelection.addWithUpdate(annotations[1]);

      expect(toastService.warning).toHaveBeenCalledWith('en.canvas.selection.onlyPoints');
      expect(activeSelection._objects.length).toBe(2);
      expect(activeSelection._objects[0]).toBe(annotations[0]);
      expect(activeSelection._objects[1]).toBe(annotations[2]);
    });

    it('should not add from the different group', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(3, 'group-id-back');
      const activeSelection = new fabric.ActiveSelection(annotations, { canvas });

      const annotationToAdd = AnnotationsHelper.generateAnnotationObjects.connectedLine(4, 'group-id-front')[0];
      activeSelection.addWithUpdate(annotationToAdd);

      expect(toastService.warning).toHaveBeenCalledWith('en.canvas.selection.onlyPointsFromSameGroup');
    });

    it('should add from the same group', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(4, 'group-id');
      const activeSelection = new fabric.ActiveSelection([annotations[0], annotations[2]], { canvas });

      activeSelection.addWithUpdate(annotations[4]);

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(activeSelection._objects.length).toBe(3);
      expect(activeSelection._objects[0]).toBe(annotations[0]);
      expect(activeSelection._objects[1]).toBe(annotations[2]);
      expect(activeSelection._objects[2]).toBe(annotations[4]);
    });
  });
});
