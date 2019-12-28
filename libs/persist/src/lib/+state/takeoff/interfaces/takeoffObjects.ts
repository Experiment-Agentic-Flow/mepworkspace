export interface AuditTrailRecord
        {
            takeoffId?: string;
            id?: string; //matches groupId in canvasObject
            quantity?: number;
            isValid?: boolean;
            systemColor?: string;
            systemId?: string;
            systemName?: string;
            picklistId?: string;
            picklistName?: string;
            jobItem?: boolean;
            itemId?: string;
            flatId?: string;
            fittingEntryId?: string;
            type?: string;
            customItem?: boolean;
            sizeId?: string;
            unitPrice?: number;
            unitLabor?: number;
            itemName?: string;
            materialName?: string;
            itemType?: string;
            manufacturerName?: string;
            userQuantityEdit?: boolean;
            drawingName?: string;
            estimateId?: string;
            priceTotal?: number;
            laborTotal?: number;
            sortOrder?: Date;
            version?: number;
        }
