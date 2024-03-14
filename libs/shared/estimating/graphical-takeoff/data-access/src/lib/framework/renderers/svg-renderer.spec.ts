import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { RequestUtils } from '../utils/request-utils';
import { SvgRenderer } from './svg-renderer';

describe('SvgRenderer', () => {
  class MockFabricObject {
    render = (_ctx: CanvasRenderingContext2D) => undefined;
    set = (propsToSet: { [prop: string]: any }) => Object.assign(this, propsToSet);
    scaleToWidth = (_width: number) => undefined;
    scaleToHeight = (_height: number) => undefined;
    _objects = [];
    [prop: string]: any;

    constructor(public type: string, props: { [prop: string]: any } = undefined) {
      Object.assign(this, props);
      return this;
    }
  }

  let svgRenderer: SvgRenderer;
  let spyResults: any;
  let requestUtils: RequestUtils;

  beforeEach(() => {
    requestUtils = MockService(RequestUtils);
    spyOn(requestUtils, 'honorInProgress').and.callFake((_tag, func) => func());

    spyResults = {
      fabric: {
        Group_ctor: (elements) => new MockFabricObject('group', { _objects: elements }),
        loadSVGFromString_func: (_content, cb) => {
          const x = new MockFabricObject('svg');
          return cb([x]);
        },
        util: {
          request_func: (_url, options) => options.onComplete({}),
        },
      },
    };

    spyOn(fabric, 'Group').and.callFake(function (elements, options) {
      return spyResults.fabric.Group_ctor(elements, options);
    });
    spyOn(fabric, 'loadSVGFromString').and.callFake((content, cb) =>
      spyResults.fabric.loadSVGFromString_func(content, cb)
    );
    spyOn(fabric.util, 'request').and.callFake((url, options) => spyResults.fabric.util.request_func(url, options));

    spyOn(console, 'warn').and.callThrough();

    TestBed.configureTestingModule({
      providers: [{ provide: RequestUtils, useValue: requestUtils }],
    });
    svgRenderer = TestBed.inject(SvgRenderer);
  });

  describe('cacheByUrl()', () => {
    it('should make use of requestUtils.honorInProgress and callback', fakeAsync(() => {
      const callback = jasmine.createSpy('callback');

      svgRenderer.cacheByUrl('test-url', callback);
      expect(requestUtils.honorInProgress).toHaveBeenCalledWith(
        'svgRenderer.cacheByUrl(test-url)',
        jasmine.any(Function)
      );

      expect(callback).not.toHaveBeenCalled();
      flush();
      expect(callback).toHaveBeenCalled();
    }));

    [undefined, null, ''].forEach((url) =>
      it(`should resolve with rejection for invalid url (${JSON.stringify(url)})`, (done) => {
        svgRenderer.cacheByUrl(url).catch((e) => {
          expect(e).toEqual('Invalid url.');
          done();
        });
      })
    );

    it('should not cache if already cached', fakeAsync((done) => {
      svgRenderer.cacheByUrl('test-url');
      flush();

      expect((fabric.loadSVGFromString as jasmine.Spy).calls.count()).toBe(1);

      svgRenderer.cacheByUrl('test-url').then(done);
      flush();

      expect((fabric.loadSVGFromString as jasmine.Spy).calls.count()).toBe(1);
    }));

    it(`when caching, should set each resulted fabric.Path's property "objectCaching" to false`, fakeAsync(() => {
      const svgGroup = new MockFabricObject('', { objectCaching: true });
      spyResults.fabric.Group_ctor = () => svgGroup;

      svgRenderer.cacheByUrl('test-url');
      flush();

      expect(svgGroup.objectCaching).toBe(false);
    }));

    it(`when caching, should set each resulted fabric.Path's property "left" to 0`, fakeAsync(() => {
      const svgGroup = new MockFabricObject('', { left: 4321 });
      spyResults.fabric.Group_ctor = () => svgGroup;

      svgRenderer.cacheByUrl('test-url');
      flush();

      expect(svgGroup.left).toBe(0);
    }));

    it(`when caching, should set each resulted fabric.Path's property "top" to 0`, fakeAsync(() => {
      const svgGroup = new MockFabricObject('', { top: 1234 });
      spyResults.fabric.Group_ctor = () => svgGroup;

      svgRenderer.cacheByUrl('test-url');
      flush();

      expect(svgGroup.top).toBe(0);
    }));

    it(`when caching, should set resulted fabric.Group's property "objectCaching" to false`, fakeAsync((done) => {
      spyResults.fabric.loadSVGFromString_func = (url, cb) => {
        const svgObjects = [
          new MockFabricObject('', { objectCaching: true }),
          new MockFabricObject('', { objectCaching: true }),
        ];

        cb(svgObjects);

        expect(svgObjects[0].objectCaching).toBe(false);
        expect(svgObjects[1].objectCaching).toBe(false);

        done();
      };

      svgRenderer.cacheByUrl('test-url');
      flush();
    }));
  });

  describe('renderFromCacheByUrl()', () => {
    describe('if given url is not already cached', () => {
      it('should throw error', () => {
        expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).toThrow();
      });

      describe('should cache and', () => {
        it('should be able to render on a future request', fakeAsync(() => {
          expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).toThrow();
          flush();
          expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).not.toThrow();
        }));

        it(`should silent reject if failing to cache (don't use logs with toastrs because this func can be called on render of each object leading to a lot of toasts)`, fakeAsync(() => {
          spyOn(svgRenderer, 'cacheByUrl').and.callFake(() => Promise.reject('😭'));

          expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).toThrow();
          flush();

          expect(console.warn).toHaveBeenCalledWith('😭');
        }));

        it('should make use of given cacheMissCallback', () => {
          spyOn(svgRenderer, 'cacheByUrl').and.callFake(() => Promise.resolve());

          const cacheMissCallback = () => {};
          expect(() =>
            svgRenderer.renderFromCacheByUrl('not-cached-initially', 1, null, null, cacheMissCallback)
          ).toThrow();

          expect(svgRenderer.cacheByUrl).toHaveBeenCalledWith('not-cached-initially', cacheMissCallback);
        });
      });
    });

    describe('if given url is already cached', () => {
      describe('render', () => {
        let cachedObject: fabric.Group;
        beforeEach(async () => {
          cachedObject = new MockFabricObject('group') as any as fabric.Group;
          spyOn(cachedObject, 'scaleToHeight');
          spyOn(cachedObject, 'scaleToWidth');
          spyOn(cachedObject, 'render');

          spyResults.fabric.Group_ctor = () => cachedObject;

          await svgRenderer.cacheByUrl('url');
        });

        const VALID_SIZE = 123;
        const VALID_FILL = '#123456';
        const VALID_STROKE = '#abcdef';

        it('should not render if canvas context is null', () => {
          svgRenderer.setCanvasContext(null);
          svgRenderer.renderFromCacheByUrl('url');
          expect(cachedObject.render).not.toHaveBeenCalled();
        });

        it('should render on set canvas context if given', () => {
          const canvasContext = { font: 'test' } as CanvasRenderingContext2D;
          svgRenderer.setCanvasContext(canvasContext);

          svgRenderer.renderFromCacheByUrl('url');

          expect(cachedObject.render).toHaveBeenCalledWith(canvasContext);
        });

        it('should scale wide svg to width of given size', () => {
          cachedObject.width = 100;
          cachedObject.height = 5;

          svgRenderer.renderFromCacheByUrl('url', VALID_SIZE);

          expect(cachedObject.scaleToHeight).not.toHaveBeenCalled();
          expect(cachedObject.scaleToWidth).toHaveBeenCalledWith(VALID_SIZE);
        });

        it('should scale tall svg to height of given size', () => {
          cachedObject.width = 1;
          cachedObject.height = 500;

          svgRenderer.renderFromCacheByUrl('url', VALID_SIZE);

          expect(cachedObject.scaleToHeight).toHaveBeenCalledWith(VALID_SIZE);
          expect(cachedObject.scaleToWidth).not.toHaveBeenCalled();
        });

        it('should apply given fill to all elements with fill', () => {
          cachedObject._objects = [
            { stroke: 'initial-stroke-0' },
            { fill: 'initial-fill-1' },
            {},
            { fill: 'initial-fill-3', stroke: 'initial-stroke-3' },
          ] as fabric.Object[];

          svgRenderer.renderFromCacheByUrl('url', VALID_SIZE, VALID_FILL);

          expect(cachedObject._objects[0].fill).not.toBeDefined();
          expect(cachedObject._objects[0].stroke).toBe('initial-stroke-0');

          expect(cachedObject._objects[1].fill).toBe(VALID_FILL);
          expect(cachedObject._objects[1].stroke).not.toBeDefined();

          expect(cachedObject._objects[2].fill).not.toBeDefined();
          expect(cachedObject._objects[2].stroke).not.toBeDefined();

          expect(cachedObject._objects[3].fill).toBe(VALID_FILL);
          expect(cachedObject._objects[3].stroke).toBe('initial-stroke-3');
        });

        it('should apply given strokeColor to all elements with stroke', () => {
          cachedObject._objects = [
            { stroke: 'initial-stroke-0' },
            { fill: 'initial-fill-1' },
            {},
            { fill: 'initial-fill-3', stroke: 'initial-stroke-3' },
          ] as fabric.Object[];

          svgRenderer.renderFromCacheByUrl('url', VALID_SIZE, undefined, VALID_STROKE);

          expect(cachedObject._objects[0].fill).not.toBeDefined();
          expect(cachedObject._objects[0].stroke).toBe(VALID_STROKE);

          expect(cachedObject._objects[1].fill).toBe('initial-fill-1');
          expect(cachedObject._objects[1].stroke).not.toBeDefined();

          expect(cachedObject._objects[2].fill).not.toBeDefined();
          expect(cachedObject._objects[2].stroke).not.toBeDefined();

          expect(cachedObject._objects[3].fill).toBe('initial-fill-3');
          expect(cachedObject._objects[3].stroke).toBe(VALID_STROKE);
        });

        it('should return cached object to be rendered', () => {
          cachedObject._objects = [
            { stroke: 'initial-stroke-0' },
            { fill: 'initial-fill-1' },
            {},
            { fill: 'initial-fill-3', stroke: 'initial-stroke-3' },
          ] as fabric.Object[];

          svgRenderer.setCanvasContext(null);
          const renderedObj = svgRenderer.renderFromCacheByUrl('url', VALID_SIZE, VALID_FILL);

          expect(renderedObj).toBe(cachedObject);
        });
      });
    });
  });

  describe('renderContent', () => {
    it('should load given svg content and render it with given options', async () => {
      const ctx = { font: 'test' } as CanvasRenderingContext2D;
      svgRenderer.setCanvasContext(ctx);

      const svgGroup = new MockFabricObject('group');
      svgGroup.width = 100;
      svgGroup.height = 50;
      svgGroup._objects = [
        { stroke: 'initial-stroke-0' },
        { fill: 'initial-fill-1' },
        {},
        { fill: 'initial-fill-3', stroke: 'initial-stroke-3' },
      ] as fabric.Object[];
      spyOn(svgGroup, 'scaleToWidth');
      spyOn(svgGroup, 'scaleToHeight');
      spyOn(svgGroup, 'render');
      spyResults.fabric.Group_ctor = function () {
        return svgGroup;
      };

      const svgString = '<svg>test</svg>';
      spyResults.fabric.loadSVGFromString_func = (str, callback) => {
        if (str === svgString) {
          return callback([]);
        }
      };

      await svgRenderer.renderFromString(svgString, 28, 'pink', 'salmon');

      expect(svgGroup.render).toHaveBeenCalledWith(ctx);

      expect(svgGroup.scaleToWidth).toHaveBeenCalledWith(28);
      expect(svgGroup.scaleToHeight).not.toHaveBeenCalled();

      expect(svgGroup._objects[0].fill).not.toBeDefined();
      expect(svgGroup._objects[0].stroke).toBe('salmon');

      expect(svgGroup._objects[1].fill).toBe('pink');
      expect(svgGroup._objects[1].stroke).not.toBeDefined();

      expect(svgGroup._objects[2].fill).not.toBeDefined();
      expect(svgGroup._objects[2].stroke).not.toBeDefined();

      expect(svgGroup._objects[3].fill).toBe('pink');
      expect(svgGroup._objects[3].stroke).toBe('salmon');
    });
  });

  describe('outputSVGGroup', () => {
    it('should return the svg representation from the url', () => {
      const fakeSVGString = '<svg>fake</svg>';
      const mockSVGGroup = <any>{
        objectCaching: true,
        left: 0,
        top: 0,
        _objects: [],
        toSVG: jasmine.createSpy().and.returnValue(fakeSVGString),
        scaleToHeight: jasmine.createSpy(),
      };
      spyOn(svgRenderer.cachedSVGsByUrl, 'get').and.returnValue(mockSVGGroup);

      const result = svgRenderer.outputSVGGroup('fake-url', <any>{});

      expect(mockSVGGroup.toSVG).toHaveBeenCalled();
      expect(result).toEqual(fakeSVGString);
    });
  });
});
