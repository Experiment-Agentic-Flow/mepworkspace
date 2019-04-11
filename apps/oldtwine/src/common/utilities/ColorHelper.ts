

export class ColorHelper {

    // https://css-tricks.com/snippets/javascript/lighten-darken-color/
    /**
     * Lightens or darkens the provided color.
     * @param color - The hex color to change.
     * @param percent - The percent to change the color.  Positive values lighten, negative values darken.
     */
    public static lightenOrDarkenColor(color: string, percent: number): string {

        let usePound = false;

        if (color[0] == "#") {
            color = color.slice(1);
            usePound = true;
        }

        const num = parseInt(color, 16);

        let red = (num >> 16) + percent;

        if (red > 255) red = 255;
        else if (red < 0) red = 0;

        var blue = ((num >> 8) & 0x00FF) + percent;

        if (blue > 255) blue = 255;
        else if (blue < 0) blue = 0;

        var green = (num & 0x0000FF) + percent;

        if (green > 255) green = 255;
        else if (green < 0) green = 0;

        return (usePound ? "#" : "") + (green | (blue << 8) | (red << 16)).toString(16);
    }
}