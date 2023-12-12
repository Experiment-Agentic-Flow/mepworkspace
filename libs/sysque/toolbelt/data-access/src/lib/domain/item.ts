
export class TooltipItem {
    header!: string;
    value!: string;
}

export interface Item {
    description: string
    id: string
    isDefault: boolean
    displayPosition: string
    image: string
    isEnabled: boolean
    tooltipItems: TooltipItem[]

    // On mouse over properties
    name: string
    fittingType: string    
    connectors: string
    shape: string
    lengthTooltip: string
    manufacturer: string
    sizeRange: string
    serviceType: string
    serviceColor: string
    bendRadius: string
    leadLength: string
    angle: string
    category: string
    
    //hanger properties
    unit: string
    spacing: string
    distFromFittings: string
    distFromCouplings: string
    distFromBeam: string
    diameter: string
    depth: string
    width: string
    errorRodLength: string
    errorHangerColor: string
    rodDiameter: string
    noOverride: boolean
}