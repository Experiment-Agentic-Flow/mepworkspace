/**
 * Represents a user.
 */
var HubUser = /** @class */ (function () {
    function HubUser() {
    }
    return HubUser;
}());
export { HubUser };
// TODO: This should be made adjustable for different applications.  
// Not everyone will want the same colors.
/**
 * Class used to select a color for a user.
 */
var UserColorPicker = /** @class */ (function () {
    function UserColorPicker() {
    }
    UserColorPicker.getNextUserColor = function () {
        var index = this._index;
        this._index = (this._index + 1) % UserColorPicker.Colors.length;
        return UserColorPicker.Colors[this._index];
    };
    UserColorPicker.getSelfColor = function () {
        return UserColorPicker.SelfColor;
    };
    // https://css-tricks.com/snippets/javascript/lighten-darken-color/
    /**
     * Lightens or darkens the provided color.
     * @param color - The hex color to change.
     * @param percent - The percent to change the color.  Positive values lighten, negative values darken.
     */
    UserColorPicker.lightenOrDarkenColor = function (color, percent) {
        var usePound = false;
        if (color[0] == "#") {
            color = color.slice(1);
            usePound = true;
        }
        var num = parseInt(color, 16);
        var red = (num >> 16) + percent;
        if (red > 255)
            red = 255;
        else if (red < 0)
            red = 0;
        var blue = ((num >> 8) & 0x00FF) + percent;
        if (blue > 255)
            blue = 255;
        else if (blue < 0)
            blue = 0;
        var green = (num & 0x0000FF) + percent;
        if (green > 255)
            green = 255;
        else if (green < 0)
            green = 0;
        return (usePound ? "#" : "") + (green | (blue << 8) | (red << 16)).toString(16);
    };
    UserColorPicker._index = 0;
    UserColorPicker.SelfColor = '#005f9e';
    UserColorPicker.Orange = '#f19437';
    UserColorPicker.Green = '#c3f41f';
    UserColorPicker.Blue = '#59f2d3';
    UserColorPicker.Purple = '#ad5fe7';
    UserColorPicker.Magenta = '#e94dae';
    UserColorPicker.Colors = [
        UserColorPicker.Orange,
        UserColorPicker.Green,
        UserColorPicker.Blue,
        UserColorPicker.Purple,
        UserColorPicker.Magenta,
        UserColorPicker.lightenOrDarkenColor(UserColorPicker.Orange, -20),
        UserColorPicker.lightenOrDarkenColor(UserColorPicker.Green, -20),
        UserColorPicker.lightenOrDarkenColor(UserColorPicker.Blue, -20),
        UserColorPicker.lightenOrDarkenColor(UserColorPicker.Purple, -20),
        UserColorPicker.lightenOrDarkenColor(UserColorPicker.Magenta, -20)
    ];
    return UserColorPicker;
}());
export { UserColorPicker };
//# sourceMappingURL=HubUser.js.map