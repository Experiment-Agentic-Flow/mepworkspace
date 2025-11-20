import { Vector3, Mesh } from 'three';
declare global {
    interface Window {
        navigationTool: () => {
            centerMarker: Mesh;
            alignmentMarker: {
                points: () => Array<Vector3>;
            };
        };
        resetTest: () => Promise<void>;
        firstReset: boolean;
        receivedEvents: Record<string, any[]>;
    }
}
