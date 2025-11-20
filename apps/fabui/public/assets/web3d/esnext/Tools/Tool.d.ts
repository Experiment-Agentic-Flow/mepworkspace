export declare abstract class Tool {
    abstract name: string;
    abstract enabled: boolean;
    set inputsEnabled(enabled: boolean);
    get inputsEnabled(): boolean;
    onCancelled?: () => void;
    cancel(): void;
    restart(): void;
}
