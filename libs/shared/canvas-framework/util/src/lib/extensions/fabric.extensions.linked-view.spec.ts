import { TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import { SvgRenderer } from '../renderers/svg-renderer';
import { FabricExtensionsLinkedView } from './fabric.extensions.linked-view';

describe('fabricExtensionsLinkedView', () => {
  
  let fabricExtensionsLinkedView: FabricExtensionsLinkedView;
 
  const svgRendererStub = {
    cachedSVGsByUrl: [],
    setCanvasContext() {},
    renderFromCacheByUrl(url,size,fill,strokeColor,callback) {
        callback();
    },
    cacheByUrl() {},
    _cacheByUrl(svgUrl) {},
    renderSvgGroup(svgGroup, size, fill, strokeColor) {},
  };

  beforeEach(() => {
    fabricExtensionsLinkedView = TestBed.configureTestingModule({
        providers: [
            { provide: SvgRenderer, useFactory: () => svgRendererStub },
        ],
    }).inject(FabricExtensionsLinkedView);
   
    fabricExtensionsLinkedView.initialize();
  
  });

  describe('initialize', () => {
    it('should initialize the fabric.LinkedView', () => {
     
      expect(fabric.LinkedView).toBeDefined();
    });

    it('should set properties on the class', () => {
      const linkedView = new fabric.LinkedView()

      expect(linkedView.groupType).toEqual("linkedView");
      expect(linkedView.type).toEqual("linkedView");
    });
  });

  describe('_render', () => {
    it('should render the svg file', () => {
      spyOn(svgRendererStub,"setCanvasContext")
      spyOn(svgRendererStub,"renderFromCacheByUrl");
     
      const linkedView = new fabric.LinkedView();
      linkedView._render(<any>{id: "1234"});
      
      expect(svgRendererStub.setCanvasContext).toHaveBeenCalledWith({id: "1234"});
      expect(svgRendererStub.renderFromCacheByUrl).toHaveBeenCalledWith('/assets/estimation/images/play2.svg',25,"#009ad9", "#009ad9", jasmine.any(Function));   
    });

    it('should log a warning to the console if the linkedView isnt cached', () => {
        spyOn(svgRendererStub,"setCanvasContext").and.throwError("not cached");
        spyOn(console,"warn");
        spyOn(svgRendererStub,"renderFromCacheByUrl");
       
        fabricExtensionsLinkedView.initialize();
        const linkedView = new fabric.LinkedView();
        linkedView._render(<any>{id: "1234"});
        
        expect(console.warn).toHaveBeenCalledWith('linked view _render error',jasmine.any(Error));
      });
  });
});