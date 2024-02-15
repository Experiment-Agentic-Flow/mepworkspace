import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { RequestUtils } from '../utils/request-utils';
import { SvgRenderer } from './svg-renderer';
import { fabric } from 'fabric';


const MockFabricObject = function (type, props = null){
  this.render = () => undefined;
  this.set = (propsToSet) => Object.assign(this, propsToSet);
  this.scaleToWidth = () => undefined;
  this.scaleToHeight = () => undefined;
  this._objects = [];

  this.type = type;
  Object.assign(this, props);
}

const fakeGroupConstructor = function (objects){
  this.type = 'group';
  this._objects = objects;
  this.clone = function (cloneCallback){
    cloneCallback(Object.assign({}, this));
  };
  this.set = function (propertySet){
    Object.assign(this, propertySet);
  };
  this.getObjects = function (){
    return [...this._objects];
  };
  this.ungroupOnCanvas = () => {
  };
  return this as fabric.Group;
};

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
  let requestUtilsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SvgRenderer, RequestUtils]
    });

    svgRenderer = TestBed.inject(SvgRenderer);
    svgRenderer.setCanvasContext(ctx);
    requestUtilsService = TestBed.inject(RequestUtils);

    spyOnAllFunctions(ctx);
    spyResults = {
      fabric: {
        loadSVGFromString_func: (_url, cb) => {
          const x = new MockFabricObject('svg');
          console.log(x);
          return cb([x]);
        },
        util: {
          request_func: (_url, options) => options.onComplete({}),
        },
      },
    };

    spyOn(fabric, 'Group').and.callFake(fakeGroupConstructor);
    spyOn(fabric, 'loadSVGFromString')
        .and.callFake((url, cb) => spyResults.fabric.loadSVGFromString_func(url, cb));

    spyOn(fabric.util, 'request')
        .and.callFake((url, options) => spyResults.fabric.util.request_func(url, options));

    spyOn(requestUtilsService, 'honorInProgress')
        .and.callFake((_tag, func) => func());
  });

  it('should be created', () => {
    expect(svgRenderer).toBeTruthy();
  });

  describe('cacheByUrl()', function (){
    it('should make use of requestUtilsService.honorInProgress and callback', fakeAsync(function (){
      const callback = jasmine.createSpy('callback');

      svgRenderer.cacheByUrl('test-url', callback);
      expect(requestUtilsService.honorInProgress).toHaveBeenCalledWith(
          'svgRenderer.cacheByUrl(test-url)',
          jasmine.any(Function),
      );

      expect(callback).not.toHaveBeenCalled();

      flush();

      expect(callback).toHaveBeenCalled();
    }));

    [undefined, null, ''].forEach(url => it(`should resolve with rejection for invalid url (${JSON.stringify(url)})`, fakeAsync(function (done){
      svgRenderer.cacheByUrl(url).catch((e) => {
        expect(e).toEqual('Invalid url.');
      });

      flush();
    })));

    it('should not cache if already cached', fakeAsync(function (done){
      svgRenderer.cacheByUrl('test-url');
      flush();

      expect(fabric.loadSVGFromString).toHaveBeenCalledTimes(1);

      svgRenderer.cacheByUrl('test-url').then(done);
      flush();

      expect(fabric.loadSVGFromString).toHaveBeenCalledTimes(1);
    }));
  });

  describe('renderFromCacheByUrl()', () => {
    describe('if given url is not already cached', () => {
      it('should throw error', () => {
        expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially')).toThrow();
      });

      describe('should cache and', () => {
        it('should make use of given cacheMissCallback', () => {
          spyOn(svgRenderer, 'cacheByUrl').and.callFake(() => Promise.resolve());

          const cacheMissCallback = () => {
          };
          expect(() => svgRenderer.renderFromCacheByUrl('not-cached-initially', 1, null, null, cacheMissCallback)).toThrow();
          expect(svgRenderer.cacheByUrl).toHaveBeenCalledWith('not-cached-initially', cacheMissCallback)
        });
      });

      it('should render the svg group', () => {
        spyOn(svgRenderer, 'renderSvgGroup');
        spyOn(svgRenderer.cachedSVGsByUrl, 'get').and.returnValue(<any>{
          objectCaching: true,
          left: 0,
          top: 0
        });

        svgRenderer.renderFromCacheByUrl('svg-url');
        expect(svgRenderer.renderSvgGroup).toHaveBeenCalled();
      })
    });

    describe('renderSvgGroup', () => {
      it('should scale the group to width', () => {
        const mockSvgObject = <any><any> {
          width: 20,
          height: 10,
          scaleToWidth(){
          },
          _objects: [],
          render(){
          }
        };
        spyOn(mockSvgObject, 'scaleToWidth');
        svgRenderer.renderSvgGroup(mockSvgObject, <any>{
          size: '',
          fill:'',
          strokeColor: '',
        });
        expect(mockSvgObject.scaleToWidth).toHaveBeenCalled();
      });

      it('should scale the group to height, if svg height is greater than width', () => {
        const mockSvgObject = <any>{
          width: 10,
          height: 20,
          scaleToHeight(){
          },
          _objects: [{fill: '', stroke: ''}],
          render(){
          }
        };

        spyOn(mockSvgObject, 'scaleToHeight');
        svgRenderer.renderSvgGroup(mockSvgObject, <any>{
          size: '',
          fill:'',
          strokeColor: '',
        });
        expect(mockSvgObject.scaleToHeight).toHaveBeenCalled();
      });

      it('should return the svg group', () => {
        const mockSvgObject = <any>{
          width: 10,
          height: 20,
          scaleToHeight(){
          },
          _objects: [{fill: '', stroke: ''}],
          render(){
          }
        };
        const result = svgRenderer.renderSvgGroup(mockSvgObject, <any>{
          size: '',
          fill:'',
          strokeColor: '',
        });
        expect(result).toEqual(mockSvgObject);

      });

      it('should set the _objects fill and stroke and return the svg group', () => {
        const mockSvgObject = <any>{
          width: 10,
          height: 20,
          scaleToHeight(){
          },
          _objects: [{fill: 'NOFILL', stroke: 'NOSTROKE'}],
          render(){
          }
        };
        const result = svgRenderer.renderSvgGroup(mockSvgObject, <any>{
          size: '',
          fill:'FILL',
          strokeColor: 'STROKE',
        });
        expect(mockSvgObject._objects[0].fill).toEqual('FILL');
        expect(mockSvgObject._objects[0].stroke).toEqual('STROKE');
        expect(result).toEqual(mockSvgObject);

      });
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
        scaleToHeight: jasmine.createSpy()
      }
      spyOn(svgRenderer.cachedSVGsByUrl, 'get').and.returnValue(mockSVGGroup);

      const result = svgRenderer.outputSVGGroup('fake-url', <any>{});

      expect(mockSVGGroup.toSVG).toHaveBeenCalled();
      expect(result).toEqual(fakeSVGString);

    });
  });


});