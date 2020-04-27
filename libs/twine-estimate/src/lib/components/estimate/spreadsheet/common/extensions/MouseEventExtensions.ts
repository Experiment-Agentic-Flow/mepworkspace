
interface MouseEvent {
    relativeTo(element: HTMLElement): IPoint;
}

// Defines a point on a plane.
interface IPoint {
    x: number;
    y: number;
}

MouseEvent.prototype.relativeTo = function (element: HTMLElement): IPoint {

    const me = this;
    let x = me.clientX;
    let y = me.clientY;
    while (element != null) {
        x -= element.offsetLeft;
        y -= element.offsetTop;
        element = <HTMLElement>element.offsetParent;
    }

    return { x: x, y: y }
}