import { VersionIconCellTemplateComponent } from './version-icon-cell-template.component';
import { ModelActionsService } from '../../../../services/model-actions.service';
import { Model3D } from '@hcworkspace/livecount/models/model';

describe('VersionIconCellTemplateComponent', () => {
  let component: VersionIconCellTemplateComponent;
  let modelActionsService: jest.Mocked<ModelActionsService>;

  beforeEach(() => {
    modelActionsService = { 
      triggerAddVersion: jest.fn(),
      triggerUpdateVersion: jest.fn()
    } as any;
    component = new VersionIconCellTemplateComponent(modelActionsService);
  });

  describe('isThisRowHovered', () => {
    let el: HTMLElement;

    beforeEach(() => {
      el = document.createElement('button');
    });

    it('should return false by default', () => {
      expect(component.isThisRowHovered(el)).toBeFalsy();
    });

    it('should return true when the same element is hovered', () => {
      component.onRowHover(true, el);
      expect(component.isThisRowHovered(el)).toBeTruthy();
    });

    it('should return false after hover ends', () => {
      component.onRowHover(true, el);
      component.onRowHover(false, el);
      expect(component.isThisRowHovered(el)).toBeFalsy();
    });

    it('should return false for a different element when another is hovered', () => {
      const otherEl = document.createElement('button');
      component.onRowHover(true, otherEl);
      expect(component.isThisRowHovered(el)).toBeFalsy();
    });

    it('should return true for a child element of the hovered element', () => {
      const parent = document.createElement('div');
      const child = document.createElement('button');
      parent.appendChild(child);
      component.onRowHover(true, parent);
      expect(component.isThisRowHovered(child)).toBeTruthy();
    });
  });

  describe('onAddVersionClick', () => {
    it('should call triggerAddVersion with the provided model and stop event propagation', () => {
      const model = { id: 'model-1', name: 'Test Model.ifc' } as Model3D;
      const mockEvent = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.onAddVersionClick(mockEvent, model);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(modelActionsService.triggerAddVersion).toHaveBeenCalledWith(model);
    });

    it('should call triggerAddVersion exactly once', () => {
      const model = { id: 'model-1', name: 'Test Model.ifc' } as Model3D;
      const mockEvent = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.onAddVersionClick(mockEvent, model);

      expect(modelActionsService.triggerAddVersion).toHaveBeenCalledTimes(1);
    });
  });

  describe('onNewVersionAvailableClick', () => {
    it('should call triggerUpdateVersion with the provided model and stop event propagation', () => {
      const model = { id: 'model-1', name: 'Test Model.ifc' } as Model3D;
      const mockEvent = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.onNewVersionAvailableClick(mockEvent, model);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(modelActionsService.triggerUpdateVersion).toHaveBeenCalledWith(model);
    });

    it('should call triggerUpdateVersion exactly once', () => {
      const model = { id: 'model-1', name: 'Test Model.ifc' } as Model3D;
      const mockEvent = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.onNewVersionAvailableClick(mockEvent, model);

      expect(modelActionsService.triggerUpdateVersion).toHaveBeenCalledTimes(1);
    });
  });
});
