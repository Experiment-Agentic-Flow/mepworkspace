import { Api } from "../Api.js";
declare global {
    interface Window {
        api: Api;
        onCursorUpdateCalls: number;
        onCursorUpdate: () => void;
        onMouseMoveCalls: number;
        onMouseMove: () => void;
    }
}
