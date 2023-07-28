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

declare global {
  namespace fabric {
    class LengthDecoration extends fabric.Text {
      specialType: DecorationSpecialTypes.lengthDecoration;
      calculateFontSizeBasedOnCanvasZoom(zoom: number, maxFontSize: number): number;
      constructor(text: string, options?: TextOptions);
    }
  }
}
