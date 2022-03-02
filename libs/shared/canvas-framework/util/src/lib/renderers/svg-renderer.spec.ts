import { TestBed } from '@angular/core/testing';
import { RequestUtils } from '../utils/request-utils';
import { SvgRenderer } from './svg-renderer';
import { fabric } from 'fabric';

class MockFabricObject {
  private render;
  private set;
  private scaleToWidth;
  private scaleToHeight;
  private _objects;
  private type;
  objectCaching;
  left;
  top
  constructor(type: any, props = null) {
    this.render = () => undefined;
    this.set = (propsToSet) => Object.assign(this, propsToSet);
    this.scaleToWidth = () => undefined;
    this.scaleToHeight = () => undefined;
    this._objects = [];

    this.type = type;
    Object.assign(this, props);
    return this;
  }
}

describe('Svg Renderer', () => {
  const ctx = <any>{
    beginPath(){
    },
    closePath(){
    },
    arc(){
    },
    moveTo(){
    },
    lineTo(){
    },
    stroke(){
    },
    fill(){
    },
    rotate(){
    },
  } as CanvasRenderingContext2D;

  let svgRenderer: SvgRenderer;
  let spyResults: any;

  beforeEach(() => {
    spyResults = {
      fabric: {
        loadSVGFromString:() =>{},
        util: {
          request: () => {},
          requestAnimFrame: 100,
        },
      },
    };
    TestBed.configureTestingModule({
      providers: [SvgRenderer]
    });

    svgRenderer = TestBed.inject(SvgRenderer);
    svgRenderer.setCanvasContext(ctx);
    spyOnAllFunctions(ctx);
    spyResults = {
      fabric: {
        Group_func: elements => new MockFabricObject('group', { _objects: elements }),
        loadSVGFromString_func: (_url, cb) => cb([new MockFabricObject('svg')]),
        util: {
          request_func: (_url, options) => options.onComplete({}),
        },
      },
    };

    spyOn(fabric, 'Group')
        .and.callFake((elements, options) => spyResults.fabric.Group_func(elements, options));
    spyOn(fabric, 'loadSVGFromString')
        .and.callFake((url, cb) => spyResults.fabric.loadSVGFromString_func(url, cb));

    spyOn(fabric.util, 'request')
        .and.callFake((url, options) => spyResults.fabric.util.request_func(url, options));

    spyOn(RequestUtils, 'honorInProgress')
        .and.callFake((_tag, func) => func());
  });

  it('should be created', () => {
    expect(svgRenderer).toBeTruthy();
  });

  describe('cacheByUrl()', function (){
    it('should make use of RequestUtils.honorInProgress and callback', function (){
      const callback = jasmine.createSpy('callback');

      svgRenderer.cacheByUrl('test-url', callback);
      expect(RequestUtils.honorInProgress).toHaveBeenCalledWith(
          'svgRenderer.cacheByUrl(test-url)',
          jasmine.any(Function),
      );

      expect(callback).not.toHaveBeenCalled();

      //expect(callback).toHaveBeenCalled();
    });

    // [undefined, null, ''].forEach(url =>
    //     it(`should resolve with rejection for invalid url (${JSON.stringify(url)})`,  (done) => {
    //   svgRenderer.cacheByUrl(url).catch(done);
    // }));


    /*Todo */

    // it('should call callback after caching',  fakeAsync((done) => {
    //   const VALID_CACHE_MISS_CALLBACK = jasmine.createSpy('cacheMissCallback');
    //
    //   spyOn(svgRenderer, '_cacheByUrl').and.returnValue(Promise.resolve());
    //
    //   svgRenderer.cacheByUrl('test-url',  VALID_CACHE_MISS_CALLBACK).then(done);
    //
    //    expect(VALID_CACHE_MISS_CALLBACK).toHaveBeenCalled()
    //
    //   // svgRenderer.cacheByUrl('test-url').then(done);
    //   // expect(fabric.loadSVGFromString).toHaveBeenCalledTimes(1);
    // }));

    // it(`when caching, should set each resulted fabric.Path's property "objectCaching" to false`, function (done){
    //   const svgGroup = new MockFabricObject({objectCaching: true});
    //   spyResults.fabric.Group_func = () => svgGroup;
    //
    //   svgRenderer.cacheByUrl('test-url').then(done);
    //
    //   expect(svgGroup.objectCaching).toBe(false);
    // });
    //
    // it(`when caching, should set each resulted fabric.Path's property "left" to 0`, function (done){
    //   const svgGroup = new MockFabricObject({left: 4321});
    //   spyResults.fabric.Group_func = () => svgGroup;
    //
    //   svgRenderer.cacheByUrl('test-url').then(done);
    //
    //   expect(svgGroup.left).toBe(0);
    // });
    //
    // it(`when caching, should set each resulted fabric.Path's property "top" to 0`, function (done){
    //   const svgGroup = new MockFabricObject({top: 1234});
    //   spyResults.fabric.Group_func = () => svgGroup;
    //
    //   svgRenderer.cacheByUrl('test-url').then(done);
    //
    //   expect(svgGroup.top).toBe(0);
    // });
    //
    // it(`when caching, should set resulted fabric.Group's property "objectCaching" to false`, function (done){
    //   spyResults.fabric.loadSVGFromString_func = (url, cb) => {
    //     const svgObjects = [
    //       new MockFabricObject({objectCaching: true}),
    //       new MockFabricObject({objectCaching: true}),
    //     ];
    //
    //     cb(svgObjects);
    //
    //     expect(svgObjects[0].objectCaching).toBe(false);
    //     expect(svgObjects[1].objectCaching).toBe(false);
    //
    //     done();
    //   };
    //
    //   svgRenderer.cacheByUrl('test-url');
    // });
  });

  describe('renderFromCacheByUrl()', () =>{
    describe('if given url is not already cached', () =>{
      it('should throw error', () =>{
        expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).toThrow();
      });

      describe('should cache and', () =>{
        // it('should be able to render on a future request', () =>{
        //   expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).toThrow();
        //   expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).not.toThrow();
        // });

        // it(`should silent reject if failing to cache (don't use logs with toastrs because this func can be called on render of each object leading to a lot of toastrs)`, () =>{
        //   spyOn(console, 'warn');
        //   spyOn(svgRenderer, 'cacheByUrl').and.callFake(() => Promise.reject('ooops'));
        //
        //   expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).toThrow();
        //
        //    expect(console.warn).toHaveBeenCalledWith('ooops');
        //   // expect(logger.error).not.toHaveBeenCalled();
        //   // expect(logger.warning).not.toHaveBeenCalled();
        // });
        //
        it('should make use of given cacheMissCallback', () =>{
          spyOn(svgRenderer, 'cacheByUrl').and.callFake(() => Promise.resolve());

          const cacheMissCallback = () => {
          };
          expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially', 1, null, null, cacheMissCallback)).toThrow();

          expect(svgRenderer.cacheByUrl).toHaveBeenCalledWith('not-cached-initially', cacheMissCallback)
        });
      });

      it('should render the svg group', () => {
        spyOn(svgRenderer, 'renderSvgGroup');
        spyOn(svgRenderer.cachedSVGsByUrl, 'get').and.returnValue({
          objectCaching: true,
          left:0,
          top: 0
        });

        svgRenderer.renderFromCacheByUrl('svg-url');
        expect(svgRenderer.renderSvgGroup).toHaveBeenCalled();
      })
    });

    describe('renderSvgGroup', () => {
      it('should scale the group to width', () => {
        const mockSvgObject = {
          width: 20,
          height: 10,
          scaleToWidth(){},
          _objects: [],
          render(){}
        };
        spyOn(mockSvgObject,'scaleToWidth');
        svgRenderer.renderSvgGroup(mockSvgObject, '','','');
        expect(mockSvgObject.scaleToWidth).toHaveBeenCalled();
      });
      it('should scale the group to width', () => {
        const mockSvgObject = {
          width: 10,
          height: 20,
          scaleToHeight(){},
          _objects: [{fill:'', stroke: ''}],
          render(){}
        };

        spyOn(mockSvgObject,'scaleToHeight');
        svgRenderer.renderSvgGroup(mockSvgObject, '','','');
        expect(mockSvgObject.scaleToHeight).toHaveBeenCalled();
      });
      it('should return the svg group', () => {
         const mockSvgObject = {
           width: 10,
           height: 20,
           scaleToHeight(){},
           _objects: [{fill:'', stroke: ''}],
           render(){}
         };
         const result = svgRenderer.renderSvgGroup(mockSvgObject, '','','');
         expect(result).toEqual(mockSvgObject);

       });
    });

  });

});