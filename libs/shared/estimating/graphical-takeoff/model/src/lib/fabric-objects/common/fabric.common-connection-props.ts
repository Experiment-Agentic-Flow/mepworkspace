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
