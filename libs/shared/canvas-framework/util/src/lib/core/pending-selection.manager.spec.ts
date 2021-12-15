import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo, AnnotationSerializer, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import DataSerializer, { SaveType } from './data-serializer';
import {AnnotationMergeProcessor} from './annotation-merge.processor';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Utilities from './utilities';
import Connection from './connection';
import PendingSelectionManager from './pending-selection.manager';
import { Subject } from 'rxjs';
import Selector from './selector';
import { first } from 'rxjs/operators';
import { ItemsList } from '@ng-select/ng-select/lib/items-list';
import { ComplexInnerSubscriber } from 'rxjs/internal/innerSubscribe';

describe('PendingSelectionManager', () => {
  let pendingSelectionManager: PendingSelectionManager;

  beforeEach(() => {
    pendingSelectionManager = TestBed.configureTestingModule({
      providers: [ ],
    }).inject(PendingSelectionManager);
  });

  describe('completeSelection()', () => {
    it('should emit the first and second selection', () => {
      let selections;
      pendingSelectionManager.annotationsSelected$.subscribe((items) => selections = items)
      pendingSelectionManager.startSelection({id: "item1"});
      
      pendingSelectionManager.completeSelection({id: "item2"});

      expect(selections).toEqual({firstItemSelected: {id: "item1"},secondItemSelected:{id: "item2"}});
    });
  });

  describe('anyPendingSelection()', () => {
    it('should return true if there has been a first item selected', () => {
      pendingSelectionManager.startSelection({id: "item1"});
      
      const selectionPending = pendingSelectionManager.anyPendingSelection();

      expect(selectionPending).toEqual(true);
    });

    it('should return false if there has not been a first item selected', () => {
      const selectionPending = pendingSelectionManager.anyPendingSelection();

      expect(selectionPending).toEqual(false);
    });
  });

  describe('verifySelection()', () => {
    it('should return false if the selection is falsy', () => {
      const isValidSelection = pendingSelectionManager.verifySelection(null);

      expect(isValidSelection).toEqual(false);
    });

    it('should return false if the selection doesnt have a group id', () => {
      const isValidSelection = pendingSelectionManager.verifySelection({id: "test"});

      expect(isValidSelection).toEqual(false);
    });

    it('should return true if the selection has a group id', () => {
      const isValidSelection = pendingSelectionManager.verifySelection({id: "test", groupId: "123456"});

      expect(isValidSelection).toEqual(true);
    });
  });

  describe('cancelSelection()', () => {
    it('should set the initial selection to null', () => {
      pendingSelectionManager.startSelection({id: "item1"});
      
      pendingSelectionManager.cancelSelection();

      expect(pendingSelectionManager.anyPendingSelection()).toEqual(false);
    });
  });
});

