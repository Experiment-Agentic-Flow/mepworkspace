export default class Config {
    /**
     * 
     */
    constructor() {
    }

    init(config: any) {

    }
    static CANVAS_DIMENSIONS = { width: 0, height: 0, scale: 1, x: 0, y: 0 };

    static SCREEN_DPI = 96;
    static DRAWING_DPI = 96;
    static DPCM = 37.795276;
    static CMMULTIPLIER = 2.54;
    static DECIMALS = 2;
    static SCALEMULTIPLIER = 1;
    static PANSTEP = 25;

    static DRAWINGSCALE = {
        scaleType: 'NoScale',
        screenLength: 1,
        screenUoM: {
            name: 'Inches',
            abbreviation: 'In',
            IsMetric: false
        },
        drawingLength: 10,
        drawingUoM: {
            name: 'Feet',
            abbreviation: 'ft',
            IsMetric: false
        }
    };

    static SELECT_STYLE = {
        apprentice: {
            border: '#a94442',
            borderDashArray: [4, 2],
            corner: '#a94442',
            cornerSize: 6,
            borderScaleFactor: 2,
            padding: 2
        },
        unlinked: {
            border: 'rgba(255, 190, 0, 0.8)',
            borderDashArray: [4, 2],
            corner: '#31708f',
            cornerSize: 6,
            borderScaleFactor: 3,
            padding: 2
        },
        linked: {
            border: 'rgba(255, 190, 0, 0.8)',
            borderDashArray: [4, 2],
            corner: '#3c763d',
            cornerSize: 6,
            borderScaleFactor: 2,
            padding: 2
        }

    };

    static ELEVATION_INDICATOR = {
        above: [0, 0],
        below: [4, 4]
    };

    static SELECT_SHADOW = {
        color: 'rgba(0, 67, 123, 0.9)',
        blur: 10,
        offsetX: 0,
        offsetY: 0,
        affectStroke: true
    };

    static UNLINKED_SHADOW = {
        color: 'rgba(0, 83, 239, 0.9)',
        blur: 6,
        offsetX: 0,
        offsetY: 0,
        affectStroke: true
    };

    static snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360];
    static showAdderAndElevation = true;
    static renderShadows = true;
    static showStaticContextMenu = false;

    static keybindings = {
        'uncount': 'Shift',
        'disconnect': 'g',
        'polar': 'Control'
    };


    static perimeter: string = '';
    static area: string = '';
    static loadScreen: any;
    static completeLoad: any;


    static allowCanvasEdits: boolean = false;
};
