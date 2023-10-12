import { AnnotationType, ObjectConnectionIds } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';
import { MaybeDecorated } from './fabric.common-decoration-props';

export type ConnectedMirrorObject = fabric.Object & { id: string };

export type ConnectableLine = fabric.Line &
  MaybeDecorated & {
    id: string;
    type: AnnotationType.line;
    length: number;
    rawLength: number;
    counted?: boolean;
  };

export interface ObjectConnection<
  TLine extends ConnectableLine = ConnectableLine,
  TMirrorObj extends ConnectedMirrorObject = ConnectedMirrorObject
> {
  /**
   * Denotes which end of the line is attached to the object:
   * * start
   *    * denotes the attached line *starts* from the object
   *    * `line.x1` and `line.y1` should match `object.left` and `object.top` respectively
   * * end
   *    * denotes the attached line *ends* at the object
   *    * `line.x2` and `line.y2` should match `object.left` and `object.top` respectively
   */
  attach: 'start' | 'end';
  line: TLine;
  mirrorObj?: TMirrorObj;
}

export type ConnectedObject<
  TLine extends ConnectableLine = ConnectableLine,
  TMirrorObj extends ConnectedMirrorObject = ConnectedMirrorObject
> = {
  connections: ObjectConnection<TLine, TMirrorObj>[];
  connectionIds: ObjectConnectionIds[];
  updateConnections: (ignoreLength?: boolean) => void;
  removeConnection: (lineId: string) => void;
};
