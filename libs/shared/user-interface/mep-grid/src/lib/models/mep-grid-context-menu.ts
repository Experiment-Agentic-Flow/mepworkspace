export interface MepGridContextMenu {
    id: string;
    text: string;
    action: string;
    items: MepGridContextMenu[];
    disabled?: boolean;
}
