// NOTE: event.keyCode is deprecated so we are switching to event.key, which is a string.  
// Also, event.code should be avoided, unless you are particualrly interested in the "keyboard code", which does 
// not take into account for keyboards where keys are not in the standard positions - e.g. German keyboards swap the Z and
// the Y keys, but the event.code field does not acount for that.  The safest field to use is event.key.  And the safest
// way to reliably test thet field is against one of these enum values below.
// Here are the string values we need, as an enum.  Add more as needed.
export enum KeyboardEventKey {
    Enter = "Enter",
    Tab = "Tab",
    Escape = "Escape",
    Shift = "Shift",
    Control = "Control",
    Alt = "Alt",
    // Space is not so intutive, might expect it to be "Space", but it is " "!
    Space = " ",
    ArrowUp = "ArrowUp", // not "Up"!
    ArrowDown = "ArrowDown",
    ArrowLeft = "ArrowLeft",
    ArrowRight = "ArrowRight",
    Home = "Home",
    End = "End",
    PageUp = "PageUp",
    PageDown = "PageDown",
    Delete = "Delete",
    Backspace = "Backspace",
    F1 = "F1",
    F2 = "F2",
    F3 = "F3",
    F4 = "F4"
}

// mistakenly made the original enum as a plural, should have been singular, this is for backward compatability
//export { KeyboardEventKey as KeyboardEventKeys }
