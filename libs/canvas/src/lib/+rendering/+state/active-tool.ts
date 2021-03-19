export interface CanvasTool {
    name: string,
    selectMode: boolean,
    groupMode: boolean,
    takeoffId?: string,
    groupId?: string,
    takeoffItem?: any,
    isAddition?: boolean,
    activeSymbolPath?: string,
    svgWidth?: number,
    svgHeight?: number,
    continuedRun?: boolean,
    //todo refactor out runinfo and drawing counts for a better continued drawing implementation
    runInfo?: any
    drawingCounts?: any
}

export default class ActiveTool {

    static tool: CanvasTool = {
        name: '',
        selectMode: false,
        groupMode: true,
        groupId: '',
        takeoffId: '',
        takeoffItem: null
    };

    static properties = {
        id: null,
        stroke: "#084a91",
        baseStroke: "#084a91",
        strokeStyle: "#000",
        strokeWidth: 3,
        vertexStroke: "#084a91",
        baseVertexStroke: "#084a91",
        radius: 3,
        smallRadius: 3,
        tinyRadius: 2,
        opacity: 1,
        fill: "#084a91",
        baseFill: "#084a91",
        label: "My Workspace",
        apprentice: false,
        counted: true,
        adder: 0,
        elevation: 0,
        isoLength: 0,
        calcLength: 0,
        detailScale: null,
        linePattern: { name: "Solid", strokeDashArray: null }
    };

    static setTool(tool: any) {

    }

    static setDefaultTool() {
        this.tool = {
            name: '',
            selectMode: false,
            groupMode: true,
            groupId: '',
            takeoffId: '',
            takeoffItem: null
        }
    }

}