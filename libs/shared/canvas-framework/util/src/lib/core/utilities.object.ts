export class ObjectUtils {
  static remove(obj: fabric.Object, canvas = obj.canvas) {
    canvas?.remove(obj);
    return canvas;
  }
}
