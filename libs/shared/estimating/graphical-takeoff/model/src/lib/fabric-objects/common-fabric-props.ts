import { AnnotationType, ObjectConnectionIds } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';

export type ConnectedMirrorObject = fabric.Object & { id: string };

export type ConnectableLine = fabric.Line &
  MaybeDecorated & {
    id: string;
    type: AnnotationType.line,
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

export type MaybeDecorated = {} | Decorated;

export type Decorated = {
  decorations: FabricDecoration[];
  persistDecorations: boolean;
  visibleDecorations?: boolean;
  updateDecorations: (updateText?: boolean) => void;
  showDecorations: (show: boolean, flattenCrossPoints?: boolean) => void;
  removeDecorations: () => void;
};

export type FabricDecoration<TFabricObject extends fabric.Object = fabric.Object> = TFabricObject & {
  specialType: DecorationSpecialTypes;
  fontSize: number;
  fontStyle: string;
  position:
    | 'top'
    | 'top-left'
    | 'top-right'
    | 'left'
    | 'right'
    | 'bottom'
    | 'bottom-right'
    | 'bottom-left'
    | 'center'
    | '';
  offset: number;
  supportHover?: boolean;
  text?: string;
  isVisible?: boolean;
  persist?: boolean;
};

export enum DecorationSpecialTypes {
  undefined = '',
  adderDecoration = 'adderDecoration',
  elevationDecoration = 'elevationDecoration',
  textDecoration = 'textDecoration',
  crossPoint = 'crossPoint',
  lengthDecoration = 'lengthDecoration',
  areaDecoration = 'areaDecoration',
  perimeterDecoration = 'perimeterDecoration',
  linkDecoration = 'linkDecoration',
}
