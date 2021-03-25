import { ScrollIntoViewDirective } from './scroll-into-view.directive';

describe('ScrollIntoToViewDirective', () => {
  it('should create an instance', () => {
    const directive = new ScrollIntoViewDirective(<any>{});
    expect(directive).toBeTruthy();
  });

  it('should create an instance', () => {
    const directive = new ScrollIntoViewDirective(<any>{});
    expect(directive).toBeTruthy();
  });

  it('should scroll to the active element', () => {
    const element = <any>{ 
      nativeElement: { 
        scrollIntoView : jasmine.createSpy('scrollIntoView')
      }
    };
    const directive = new ScrollIntoViewDirective(element);
    directive.isActive = true;
    directive.ngOnChanges({});
    expect(element.nativeElement.scrollIntoView).toHaveBeenCalled();
  });

  it('should NOT scroll non-active elements into view', () => {
    const element = <any>{ 
      nativeElement: { 
        scrollIntoView : jasmine.createSpy('scrollIntoView')
      }
    };
    const directive = new ScrollIntoViewDirective(element);
    directive.isActive = false;
    directive.ngOnChanges({});
    expect(element.nativeElement.scrollIntoView).not.toHaveBeenCalled();
  });
});
