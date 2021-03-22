export interface CanvasMode {
    name: string;
}

export default class ActiveMode {

    static mode: CanvasMode = {
        name:'Select'
    };

    static setMode(mode: any) {

    }

}