export interface Item {
    description: string
    id: string
    isDefault: boolean
    displayPosition: string
    image: string
    isEnabled: boolean

    // On mouse over properties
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
}