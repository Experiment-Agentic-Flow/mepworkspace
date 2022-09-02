
interface KeyboardEvent {
    isArrowKey(): boolean;
}

KeyboardEvent.prototype.isArrowKey = function () {
    const me = <KeyboardEvent>this;
    // ArrowLeft (37), ArrowUp (38), ArrowRight (39), ArrowDown (40)
    // tslint:disable-next-line: deprecation
    return (36 < me.keyCode && me.keyCode < 41);
}
