import { eventually } from '@technology/web3d/dist/esnext/Helpers/test-utils.js';
import { worldToScreenPoint } from '@technology/web3d/dist/esnext/Picker/Picker.js';
import { Vector2 } from 'three';
import { expect } from 'chai';
export const sendMouseEvent = async (page, event, position, ctrlKey, button = null) => {
    await page.evaluate((eventType, x, y, ctrlKey, aButton) => {
        const viewer = document.querySelector('web3d-viewer');
        const rect = viewer.getBoundingClientRect();
        const shadow = viewer.shadowRoot;
        const canvas = shadow.querySelector('canvas');
        const button = aButton === null || eventType === 'mouseup' ? 0 : aButton === 'left' ? 0 : aButton === 'right' ? 2 : 1;
        const buttons = aButton === null ? 0 : aButton === 'left' ? 1 : aButton === 'right' ? 2 : 4;
        const mouseEvent = new MouseEvent(eventType, {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: rect.left + x,
            clientY: rect.top + y,
            ctrlKey,
            button,
            buttons,
        });
        if (eventType === 'mousemove') {
            viewer.dispatchEvent(mouseEvent);
        }
        else {
            canvas.dispatchEvent(mouseEvent);
        }
    }, event, position.x, position.y, ctrlKey, button);
};
export const sendMouseMoveEvent = async (page, position, ctrlKey, button = null) => {
    await sendMouseEvent(page, 'mousemove', position, ctrlKey, button);
};
export const sendMouseWheelEvent = async (page, deltaY, ctrlKey, position) => {
    // Send synthetic wheel event with ctrlKey flag to ensure proper event handling
    await page.evaluate((deltaY, ctrl, position) => {
        const viewer = document.querySelector('web3d-viewer');
        const rect = viewer.getBoundingClientRect();
        const shadow = viewer.shadowRoot;
        const canvas = shadow.querySelector('canvas');
        // Create synthetic wheel event with ctrlKey flag
        const iterations = Math.abs(deltaY);
        const delta = deltaY < 0 ? -1 : 1;
        const DELTA_DEFAULT_INCREMENT = 120;
        for (let i = 0; i < iterations; i++) {
            const wheelEvent = new WheelEvent('wheel', {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX: rect.left + (position ? position.x : rect.width / 2),
                clientY: rect.top + (position ? position.y : rect.height / 2),
                ctrlKey: ctrl,
                deltaY: delta * DELTA_DEFAULT_INCREMENT,
                deltaMode: 0, // DOM_DELTA_PIXEL
            });
            canvas.dispatchEvent(wheelEvent);
        }
    }, deltaY, ctrlKey, position);
};
export const sendMouseClickEvent = async (page, position, ctrlKey, button) => {
    await sendMouseMoveEvent(page, position, ctrlKey);
    await sendMouseEvent(page, 'mousedown', position, ctrlKey, button);
    await sendMouseEvent(page, 'mouseup', position, ctrlKey);
    await sendMouseMoveEvent(page, position, false);
};
export const sendDragAndDropEvent = async (page, startPosition, displacement, button) => {
    const endPosition = startPosition.clone().add(displacement);
    await page.mouse.move(startPosition.x, startPosition.y);
    await page.mouse.down({ button });
    await page.mouse.move(endPosition.x, endPosition.y);
    await page.mouse.up({ button });
};
const getCurrentIntersectionsCalculated = async (page) => {
    const result = await page.evaluate(() => {
        return window?.intersections;
    });
    return result;
};
export const expectIntersectionsCalculated = async (page, action) => {
    const prevIntersections = await getCurrentIntersectionsCalculated(page);
    await action();
    await eventually(page, async () => {
        const intersections = await getCurrentIntersectionsCalculated(page);
        expect(intersections).to.be.greaterThan(prevIntersections, 'Intersection should change after action');
        await waitForRender(page);
    });
};
export const expectNewNavigationEndEvent = async (page, action, actionDescription = '') => {
    const previousNavigationEndEventsCount = await page.evaluate(async () => {
        return window.getReceivedEventsCount('navigationend');
    });
    await action();
    await eventually(page, async () => {
        const currentNavigationEndEventsCount = await page.evaluate(async () => {
            return window.getReceivedEventsCount('navigationend');
        });
        expect(currentNavigationEndEventsCount).to.be.greaterThan(previousNavigationEndEventsCount, 'New navigation end event should be emitted after action ' + actionDescription);
    });
};
export const waitForRender = async (page) => {
    await page.evaluate(async () => {
        const viewer = document.querySelector('web3d-viewer');
        await viewer.waitForRender();
    });
};
export const getLastReceivedEvent = async (page, eventType) => {
    const detail = await page.evaluate((eventType) => {
        const event = window.getLastReceivedEvent(eventType);
        return event?.detail ? JSON.stringify(event?.detail) : null;
    }, eventType);
    return detail ? { detail: JSON.parse(detail) } : null;
};
export const getWorldToScreen = async (page) => {
    const { matrixWorldInverse, projectionMatrix, width, height } = await page.evaluate(() => {
        const viewer = document.querySelector('web3d-viewer');
        return {
            matrixWorldInverse: viewer.camera.matrixWorld.clone().invert(),
            projectionMatrix: viewer.camera.projectionMatrix,
            width: viewer.getBoundingClientRect().width,
            height: viewer.getBoundingClientRect().height,
        };
    });
    const camera = { matrixWorldInverse, projectionMatrix };
    return (point) => {
        const dot = worldToScreenPoint(point, camera, width, height);
        return new Vector2(dot.x, dot.y); // attention: clone or create new result from worldToScreenPoint, as the same return object is used for all calls
    };
};
//# sourceMappingURL=AlignmentNavigationTool-test-utils.js.map