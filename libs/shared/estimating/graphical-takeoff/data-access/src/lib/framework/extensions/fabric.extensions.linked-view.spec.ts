import { TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { SvgRenderer } from '../renderers/svg-renderer';
import { FabricExtensionsLinkedView } from './fabric.extensions.linked-view';

describe('fabricExtensionsLinkedView', () => {
  let fabricExtensionsLinkedView: FabricExtensionsLinkedView;

  let svgRenderer: SvgRenderer;

  beforeEach(() => {
    svgRenderer = MockService(SvgRenderer);

    jest.spyOn(console, 'warn').mockImplementation();

    fabricExtensionsLinkedView = TestBed.configureTestingModule({
      providers: [{ provide: SvgRenderer, useFactory: () => svgRenderer }],
    }).inject(FabricExtensionsLinkedView);

    fabricExtensionsLinkedView.initialize();
  });

  describe('initialize', () => {
    it('should initialize the fabric.LinkedView', () => {
      expect(fabric.LinkedView).toBeDefined();
    });

    it('should set properties on the class', () => {
      const linkedView = new fabric.LinkedView();

      expect(linkedView.groupType).toEqual('linkedView');
      expect(linkedView.type).toEqual('linkedView');
    });
  });

  describe('_render', () => {
    it('should render the svg file', () => {
      jest.spyOn(svgRenderer, 'setCanvasContext');
      jest.spyOn(svgRenderer, 'renderFromCacheByUrl');

      const ctx = { font: 'test' } as CanvasRenderingContext2D;

      const linkedView = new fabric.LinkedView();
      linkedView._render(ctx);

      expect(svgRenderer.setCanvasContext).toHaveBeenCalledWith(ctx);
      expect(svgRenderer.renderFromCacheByUrl).toHaveBeenCalledWith(
        '/assets/estimation/images/play2.svg',
        linkedView.radius * 2,
        '#009ad9',
        '#009ad9',
        expect.any(Function)
      );
    });

    it('should log a warning to the console if the linkedView isnt cached', () => {
      jest.spyOn(svgRenderer, 'setCanvasContext').mockImplementation(() => {
        throw new Error('not cached');
      });
      jest.spyOn(console, 'warn');
      jest.spyOn(svgRenderer, 'renderFromCacheByUrl');

      fabricExtensionsLinkedView.initialize();
      const linkedView = new fabric.LinkedView();
      linkedView._render(<any>{ id: '1234' });

      expect(console.warn).toHaveBeenCalledWith('linked view _render error', expect.any(Error));
    });

    it('should set the radius of the object to radius if linkedViewUseRadius is true', () => {
      jest.spyOn(svgRenderer, 'setCanvasContext');
      jest.spyOn(svgRenderer, 'renderFromCacheByUrl');

      const ctx = { font: 'test' } as CanvasRenderingContext2D;

      const linkedView = new fabric.LinkedView();
      linkedView.linkedView = { linkedViewUseRadius: true };
      linkedView.radius = 10;
      linkedView._render(ctx);

      expect(svgRenderer.renderFromCacheByUrl).toHaveBeenCalledWith(
        '/assets/estimation/images/play2.svg',
        linkedView.radius * 2,
        '#009ad9',
        '#009ad9',
        expect.any(Function)
      );
      expect(linkedView.radius).toEqual(10);
    });

    it('should set the radius of the object to 25 if linkedViewUseRadius is false', () => {
      jest.spyOn(svgRenderer, 'setCanvasContext');
      jest.spyOn(svgRenderer, 'renderFromCacheByUrl');

      const ctx = { font: 'test' } as CanvasRenderingContext2D;

      const linkedView = new fabric.LinkedView();
      linkedView.linkedView = { linkedViewUseRadius: false };
      linkedView.radius = 10;
      linkedView._render(ctx);

      expect(svgRenderer.renderFromCacheByUrl).toHaveBeenCalledWith(
        '/assets/estimation/images/play2.svg',
        25,
        '#009ad9',
        '#009ad9',
        expect.any(Function)
      );
      expect(linkedView.radius).toEqual(12.5);
    });
  });
});
