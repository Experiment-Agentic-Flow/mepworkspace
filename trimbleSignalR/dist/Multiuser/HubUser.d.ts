/**
 * Represents a user.
 */
export declare class HubUser {
    connectionId: string;
    name: string;
    color: string;
    /**
     * Whether or not the user is the current, local user.
     * This is not set from the service and must be set at the client.
     */
    isSelf: boolean;
}
/**
 * Class used to select a color for a user.
 */
export declare class UserColorPicker {
    private static _index;
    protected static readonly SelfColor = "#005f9e";
    protected static readonly Orange = "#f19437";
    protected static readonly Green = "#c3f41f";
    protected static readonly Blue = "#59f2d3";
    protected static readonly Purple = "#ad5fe7";
    protected static readonly Magenta = "#e94dae";
    protected static readonly Colors: Array<string>;
    static getNextUserColor(): string;
    static getSelfColor(): string;
    /**
     * Lightens or darkens the provided color.
     * @param color - The hex color to change.
     * @param percent - The percent to change the color.  Positive values lighten, negative values darken.
     */
    private static lightenOrDarkenColor;
}
