import { PersistConfig } from '@hcworkspace/persist';
import { PersistConfigService } from './../../config/services/persist-config.service';
import { Injectable, Inject } from '@angular/core';
import { CANVAS_OBJECT_GROUP_TYPE } from '../interfaces/canvasObjects';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TakeoffService {


  constructor(@Inject(PersistConfigService)public env: PersistConfig, private httpClient: HttpClient) { }


  getAllTakeoffByDrawingId(drawingId): Observable<any> {
    // return this.httpClient.get(this.env.takeoffURI + '/audit/' + drawingId).pipe(
    return this.httpClient.get(this.env.takeoffURI + '/takeoff/' + drawingId).pipe(
      catchError(this.handleError('getAllTakeoffByDrawingId', []))
    );
  }

  // filterTakeoffByDrawingId(drawingId, filter): Observable<any> {
  //   return this.httpClient.post(this.env.takeoffURI +'filter/' + drawingId, filter).pipe(
  //     catchError(this.handleError('filterTakeoffByDrawingId', []))
  //   );
  // }

  saveTakeoff(takeoff): Observable<any> {
    // return this.httpClient.put(this.env.takeoffURI + '/audit/', takeoff).pipe(
    return this.httpClient.put(this.env.takeoffURI + '/takeoff/', takeoff).pipe(      
      catchError(this.handleError('saveTakeoff', []))
    );
  }

  //devnote: this endpoint not being used at moment
  // deleteTakeoffById(drawingId, takeoffId): Observable<any> {
  //   return this.httpClient.delete(this.env.takeoffURI + drawingId +'/' + takeoffId).pipe(
  //     catchError(this.handleError('deleteTakeoffById', []))
  //   );
  // }

  deleteAllTakeoffByIds(drawingId, takeoffIds): Observable<any> {
    // return this.httpClient.delete(this.env.takeoffURI +'/audit/'+ drawingId + '/' + takeoffIds).pipe(
    return this.httpClient.delete(this.env.takeoffURI +'/takeoff/'+ drawingId + '/' + takeoffIds).pipe(      
      catchError(this.handleError('deleteTakeoffById', []))
    );
  }



  public getTakeoffObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      CANVAS_OBJECT_GROUP_TYPE.pointGroup
    ];
  }

  public getStyleEditableObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.arrowLine,
      CANVAS_OBJECT_GROUP_TYPE.circle,
      CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      CANVAS_OBJECT_GROUP_TYPE.connectedPolygon,
      CANVAS_OBJECT_GROUP_TYPE.dimensionLine,
      CANVAS_OBJECT_GROUP_TYPE.highlighter,
      CANVAS_OBJECT_GROUP_TYPE.pointGroup,
      CANVAS_OBJECT_GROUP_TYPE.polygon,
      CANVAS_OBJECT_GROUP_TYPE.rectangle,
      CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace,
      CANVAS_OBJECT_GROUP_TYPE.stickyNote
    ];
  }

  public getTextEditableObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace,
      CANVAS_OBJECT_GROUP_TYPE.stickyNote
    ];
  }

  public getVertexEditableObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.pointGroup,
      CANVAS_OBJECT_GROUP_TYPE.dimensionLine
    ];
  }




  public getMockSVGObjects(drawingId) {
    return drawingId === 'mockDrawingId1'
    ? this.getMockSVGObjects1()
    : this.getMockSVGObjects2();
  }

  getMockSVGObjects1() {
    const svgObjects = [
      {
        name: 'room23a',
        path: '<polygon fill="#f45c42" stroke="#231F20" points="25.38379,478.72852 20.88379,478.72852 22.21729,444.89551 56.05029,445.89551 54.88379,479.89551 33.38379,479.06152 33.55029,476.89551 52.88379,477.56152 53.71729,447.89551 23.88379,446.89551 22.71729,476.22852 25.71729,476.72852 "/>'
      },
      {
        name: 'corner',
        path: '<polyline fill="none" stroke="#f45c42" points="90.71729,533.72852 90.71729,515.72852 85.05029,515.72852 85.88379,482.39551 90.21729,482.56152 89.21729,513.06055 182.88379,512.56055 182.88379,514.89551 "/>'
      },
      {
        name: 'wall',
        path: '<path fill="none" stroke="#f45c42" d="M187.71729,514.56152v-2.16602H333.2168v5.5l-4,0.16602l0.33301,11.66699h2.83398 l-0.16699,2.83301l-9.33301-0.33301v-2.33301l3.66602-0.5v-14h-9.66602v6.16602h1.33301v1.33398h-1.66699 c0,0-2.5,0.83301-0.16602,2.83301h1.66602l0.16699,1.5h-1.66699l0.16699,3.16699l4.33301-0.16699v2.16699H307.7168v-1.66699h6v-15.5 h-9.1665v15h1.5v2.5h-22.83301v-3h1.33301v1.16699h9.5v-16h-15.83301"/>'
      },
      {
        name: 'southRooms',
        path: '<path fill="none" stroke="#f45c42" d="M249.71729,544.72852h55.1665v3.83301h-1.3335v2.5h-6.6665v-2.83301h-18v2.33301h-5.5 v-2.33301h-18.1665v2.33301h-2v7.83398h3.1665v6.33301h-3.1665v17.66699h2.83301v2.16602h17.16699v-2h5.1665v2h18.1665v-2.16602 h1.8335v-17.66699h-1.1665v-6.5h6.83301v6.5l-2.0835,2.08398v15.58301h1.91699v1.66602h14.66602l1.83398-1.83301v-18.33301 l-1.25-1.25v-4.75h6.75v4.66602l-1.58398,1.58301v17.75098l2.125,2.125h16.45898l2.39551-2.39551v-17.39648l-1.11426-1.11426 v-5.05273h4.21875v-1.66602h2.66602v7h-1.33301v17.83301l3.25,3.25h12.91699l2.45801-2.45898v-19.12402h-2.125v-6.66699h6.5 v27.66699h15v-28.16699h5v1.5h1.5v6.5h-1.66699v17.66699l2.25,2.25h15.08398l2.375-2.375v-17.54199h-2.20898v-6.83301h9.16699 v6.83301l-2.08301,2.08398v16.08301l2.375,2.375h12.54102l2.43848-2.43848v-17.10352l-2.13574-2.13574v-5.19727h2.19727v-8.66699 H423.2168v-4.66699h45.16699v5.16699h-2.83398v1.33301H447.2168v-2h-8.5v8.83398c0,0,3,0.16699,2.83301,2.5 c0,0,0.66699,3.16602-2.16602,3.16602v21.33398h7c0,0-0.66699,2.5,2.5,2l0.16602,2.33301"/>'
      }
    ]
    return svgObjects;
  }


  getMockSVGObjects2() {
    const svgObjects = [
      {
        name: 'leftwall',
        path: '<path fill="none" stroke="#f45c42" d="M 11007.690652 6224.265954 L 11007.690652 6315.093113 L 11007.690652 6224.265954 L 11072.897464 6224.265954 " transform="matrix(0.206135,0,0,-0.206135,0,2160)"/>'
      },
      {
        name: 'rightwall',
        path: '<path fill="none" stroke="#f45c42" d="M 11007.690652 6224.265954 L 11072.897464 6224.265954 L 11072.897464 6315.093113 " transform="matrix(0.206135,0,0,-0.206135,0,2160)"/>'
      },
      {
        name: 'unknown3',
        path: '<path fill="none" stroke="#f45c42" d="M 11072.897464 6224.265954 L 11072.897464 6315.093113 " transform="matrix(0.206135,0,0,-0.206135,0,2160)"/>'
      },
      {
        name: 'unknown4',
        path: '<path fill="none" stroke="#f45c42" d="M 11072.897464 6315.093113 L 11072.897464 6315.661611 M 11007.690652 6315.093113 L 11007.690652 6315.661611 M 11007.690652 6224.265954 L 11007.690652 6224.853403 M 11072.897464 6224.265954 L 11072.897464 6224.853403 M 11007.690652 6315.093113 L 11007.690652 6315.661611 M 11072.897464 6315.093113 L 11072.897464 6315.661611 M 11072.897464 6224.265954 L 11072.897464 6224.853403 M 11007.690652 6224.265954 L 11007.690652 6224.853403 " transform="matrix(0.206135,0,0,-0.206135,0,2160)"/>'
      }
    ]
    return svgObjects;
  }



  public getMockTakeoffByDrawingId(drawingId) {
    return drawingId === 'mockDrawingId1'
      ? this.getMockAnnotations1()
      : this.getMockAnnotations2();
  }

  getMockAnnotations1() {
    // BIG UGLY MOCK DATA
    const mockAnnotations = {
      objects: [
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 205.12,
          top: 143.11,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '6422abb1-5760-490e-9f8d-414383cf3d59',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'f9e5401e-a5b5-4e11-b7e5-e831e77930dd',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid1',
          workspaceId: '',
          ordinal: 1,
          line1Id: -1,
          line2Id: '5c13cfbe-5af0-4858-8166-bf5f5c4cd9b1',
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#dc2127',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f2',
            name: 'Carbon Steel Pipe Elbow'
          }
        },
        {
          type: 'line',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 187.23,
          top: 420.38,
          width: 35.78,
          height: 554.54,
          fill: '#000000',
          stroke: '#dc2127',
          strokeWidth: 7,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '5c13cfbe-5af0-4858-8166-bf5f5c4cd9b1',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'f9e5401e-a5b5-4e11-b7e5-e831e77930dd',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid1',
          workspaceId: '',
          ordinal: 2,
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 555.6971,
          length: 7.41,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#dc2127',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f3',
            name: 'Carbon Steel Pipe'
          },
          x1: 17.888523710510427,
          x2: -17.888523710510427,
          y1: -277.2721175129117,
          y2: 277.2721175129117
        },
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 169.34,
          top: 697.65,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '831c90b1-b5b2-4b3d-bc6e-06f16e840b67',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'f9e5401e-a5b5-4e11-b7e5-e831e77930dd',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid1',
          workspaceId: '',
          ordinal: 3,
          line1Id: '5c13cfbe-5af0-4858-8166-bf5f5c4cd9b1',
          line2Id: 'b3f14a1b-3aee-4e71-a8c6-005389be3e7c',
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#dc2127',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f2',
            name: 'Carbon Steel Pipe'
          }
        },
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 162.37,
          top: 148.05,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: 'a5af2e13-da15-41b2-8e7b-bcc172fe4f38',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'b3d78ae4-7751-4af3-b4b5-6a0b1cee2b83',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid2',
          workspaceId: '',
          ordinal: 5,
          line1Id: '429a854e-1ddf-4d6e-9c9b-86cdd4729220',
          line2Id: 'be1d8c6b-3507-48f5-b14d-b5fc2302d9e9',
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#dc2127',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f4',
            name: 'Copper Pipe Elbow'
          }
        },
        {
          type: 'line',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 159.39,
          top: 279.98,
          width: 5.97,
          height: 263.86,
          fill: '#000000',
          stroke: '#dc2127',
          strokeWidth: 7,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: 'be1d8c6b-3507-48f5-b14d-b5fc2302d9e9',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'b3d78ae4-7751-4af3-b4b5-6a0b1cee2b83',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid2',
          workspaceId: '',
          ordinal: 6,
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 263.926,
          length: 3.52,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#dc2127',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f5',
            name: 'Copper Pipe'
          },
          x1: 2.984824066612944,
          x2: -2.984824066612944,
          y1: -131.92922374429222,
          y2: 131.92922374429222
        },
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 156.4,
          top: 411.91,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '2cc02a39-a53c-41e9-843d-54a0e170972d',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'b3d78ae4-7751-4af3-b4b5-6a0b1cee2b83',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid2',
          workspaceId: '',
          ordinal: 7,
          line1Id: 'be1d8c6b-3507-48f5-b14d-b5fc2302d9e9',
          line2Id: -1,
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#dc2127',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f4',
            name: 'Copper Pipe'
          }
        }
      ],
      background: null
    };
    return mockAnnotations;
  }

  getMockAnnotations2() {
    // BIG UGLY MOCK DATA
    const mockAnnotations = {
      objects: [
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 205.12,
          top: 143.11,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '6422abb1-5760-490e-9f8d-414383cf3d59',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'f9e5401e-a5b5-4e11-b7e5-e831e77930dd',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid1',
          workspaceId: '',
          ordinal: 1,
          line1Id: -1,
          line2Id: '5c13cfbe-5af0-4858-8166-bf5f5c4cd9b1',
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#21DC7F',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f2',
            name: 'Carbon Steel Pipe'
          }
        },
        {
          type: 'line',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 187.23,
          top: 420.38,
          width: 35.78,
          height: 554.54,
          fill: '#000000',
          stroke: '#21DC7F',
          strokeWidth: 7,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '5c13cfbe-5af0-4858-8166-bf5f5c4cd9b1',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'f9e5401e-a5b5-4e11-b7e5-e831e77930dd',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid1',
          workspaceId: '',
          ordinal: 2,
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 555.6971,
          length: 7.41,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#21DC7F',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f2',
            name: 'Carbon Steel Pipe'
          },
          x1: 17.888523710510427,
          x2: -17.888523710510427,
          y1: -277.2721175129117,
          y2: 277.2721175129117
        },
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 169.34,
          top: 697.65,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '831c90b1-b5b2-4b3d-bc6e-06f16e840b67',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'f9e5401e-a5b5-4e11-b7e5-e831e77930dd',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid1',
          workspaceId: '',
          ordinal: 3,
          line1Id: '5c13cfbe-5af0-4858-8166-bf5f5c4cd9b1',
          line2Id: 'b3f14a1b-3aee-4e71-a8c6-005389be3e7c',
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#21DC7F',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f2',
            name: 'Carbon Steel Pipe'
          }
        },
        {
          type: 'line',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 401.9,
          top: 711.96,
          width: 465.1,
          height: 28.62,
          fill: '#000000',
          stroke: '#21DC7F',
          strokeWidth: 7,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: '…',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '885327c8-d3eb-4d06-9d2f-97765ad60ad1',
            name: 'Copper Pipe'
          },
          x1: 0,
          x2: 0,
          y1: -20.893768466290624,
          y2: 20.893768466290624
        },
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 162.37,
          top: 148.05,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: 'a5af2e13-da15-41b2-8e7b-bcc172fe4f38',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'b3d78ae4-7751-4af3-b4b5-6a0b1cee2b83',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid2',
          workspaceId: '',
          ordinal: 5,
          line1Id: '429a854e-1ddf-4d6e-9c9b-86cdd4729220',
          line2Id: 'be1d8c6b-3507-48f5-b14d-b5fc2302d9e9',
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#21DC7F',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '885327c8-d3eb-4d06-9d2f-97765ad60ad1',
            name: 'Copper Pipe'
          }
        },
        {
          type: 'line',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 159.39,
          top: 279.98,
          width: 5.97,
          height: 263.86,
          fill: '#000000',
          stroke: '#21DC7F',
          strokeWidth: 7,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: 'be1d8c6b-3507-48f5-b14d-b5fc2302d9e9',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'b3d78ae4-7751-4af3-b4b5-6a0b1cee2b83',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid2',
          workspaceId: '',
          ordinal: 6,
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 263.926,
          length: 3.52,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#21DC7F',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '885327c8-d3eb-4d06-9d2f-97765ad60ad1',
            name: 'Copper Pipe'
          },
          x1: 2.984824066612944,
          x2: -2.984824066612944,
          y1: -131.92922374429222,
          y2: 131.92922374429222
        },
        {
          type: 'circle',
          version: 1,
          originX: 'center',
          originY: 'center',
          left: 156.4,
          top: 411.91,
          width: 10,
          height: 10,
          fill: '#000000',
          stroke: '#46d6db',
          strokeWidth: 4,
          strokeDashArray: null,
          strokeLineCap: 'butt',
          strokeLineJoin: 'miter',
          strokeMiterLimit: 10,
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          shadow: null,
          visible: true,
          clipTo: null,
          backgroundColor: '',
          fillRule: 'nonzero',
          paintFirst: 'fill',
          globalCompositeOperation: 'source-over',
          transformMatrix: null,
          skewX: 0,
          skewY: 0,
          radius: 5,
          startAngle: 0,
          endAngle: 6.283185307179586,
          drawingId: 'bd1d4806-57ce-44d4-ad0c-c12caad32cb4',
          jobId: '7b66f477-53d6-4946-8594-138e6ecfa6f5',
          id: '2cc02a39-a53c-41e9-843d-54a0e170972d',
          userId: '70e8991c-35bb-4ea7-9f5d-69e07674ba4a',
          userName: 'William Thomas',
          groupId: 'b3d78ae4-7751-4af3-b4b5-6a0b1cee2b83',
          groupType: 'connectedLine',
          takeoffId: 'takeoffid2',
          workspaceId: '',
          ordinal: 7,
          line1Id: 'be1d8c6b-3507-48f5-b14d-b5fc2302d9e9',
          line2Id: -1,
          apprentice: false,
          counted: true,
          elevation: 0,
          rawLength: 0,
          length: 0,
          locked: false,
          isoLength: 0,
          detailScaleMultiplier: null,
          isIsometric: false,
          linePattern: {
            name: 'Solid',
            strokeDashArray: null
          },
          hidden: false,
          baseStroke: '#21DC7F',
          baseVertexStroke: '#46d6db',
          baseFill: '#000000',
          baseStrokeDashArray: null,
          styleId: '400de83f-92eb-4b90-894e-30b259134260',
          layerId: '54cb381e-0d88-425c-836c-33655d3c7bf4',
          layer: 'Default_Mechanical',
          industry: 'Mechanical',
          takeoffItem: {
            id: '885327c8-d3eb-4d06-9d2f-97765ad60ad1',
            name: 'Copper Pipe'
          }
        }
      ],
      background: null
    };
    return mockAnnotations;
  }

    /**
 * Handle Http operation that failed.
 * Let the app continue.
 * @param operation - name of the operation that failed
 * @param result - optional value to return as the observable result
 */
private handleError<T> (operation = 'operation', result?: T) {
  return (error: any): Observable<T> => {

    // TODO: send the error to remote logging infrastructure
    console.error(error); // log to console instead

    // TODO: better job of transforming error for user consumption
    //this.toastService.error(`${operation} failed: ${error.message}`);
    // Let the app keep running by returning an empty result.
    return of(result as T);
  };
}
}
