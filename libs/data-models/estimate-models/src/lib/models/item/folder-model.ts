
export interface CatalogFolder
{
    id: string;
    text: string;
    items: CatalogFolder[];
    schedules: ConsumerSchedule[];
}

export interface ConsumerSchedule
{
    id: string;
    name: string;
    path: string;
}