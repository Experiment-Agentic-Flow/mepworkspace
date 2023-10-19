/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class ProjectList {
    project: string
    id: number
}

export class PanelList {
    project!: string
    id!: number
    panel!: string
}
export class CircuitList {
    project!: string
    panel!: string
    circuitName!: string
    ischecked!: boolean
    id!: number
}
