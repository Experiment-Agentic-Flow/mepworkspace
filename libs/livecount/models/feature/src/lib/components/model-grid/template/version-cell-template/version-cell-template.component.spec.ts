import { VersionCellTemplateComponent } from './version-cell-template.component';

describe('VersionCellTemplateComponent', () => {
  let component: VersionCellTemplateComponent;

  beforeEach(() => {
    component = new VersionCellTemplateComponent();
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
});
