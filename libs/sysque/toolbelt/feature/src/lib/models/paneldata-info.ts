/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class projectlist {
    project: string
    id: number
}

export class panellist {
    project!: string
    id!: number
    panel!: string
}
export class circuitlist {
    project!: string
    panel!: string
    circuitName!: string
    ischecked!: boolean
    id!: number
}
