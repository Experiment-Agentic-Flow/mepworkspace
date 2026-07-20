import { DndDirective } from './dnd.directive';

describe('Drag and Drop Directive', () => {
  it('should create an instance with dragover', () => {
    const event = { stopPropagation: () => {}, preventDefault: () => {} } as MouseEvent;
    let directive = new DndDirective();
    directive.onDragOver(event);
  });

  it('should create an instance with dragleave', () => {
    const event = { stopPropagation: () => {}, preventDefault: () => {} } as MouseEvent;
    let directive = new DndDirective();
    directive.onDragLeave(event);
  });

  it('should create an instance with drop', () => {
    const event = {
      dataTransfer: { files: [{ name: 'abc.xml', size: 500001 }] },
      stopPropagation: () => {},
      preventDefault: () => {},
    };
    let directive = new DndDirective();
    spyOn(directive, 'onDrop').and.callThrough();
    directive.onDrop(event);
    expect(directive.onDrop).toHaveBeenCalled();
    expect(directive.files.length).toEqual(1);
  });
});
