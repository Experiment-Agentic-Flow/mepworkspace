import { compareScreenshots, createPage, launchBrowserRealGPU, launchServer, waitForModelsToFullyRender, waitForTimeout, } from '@technology/web3d/dist/esnext/Helpers/test-utils.js';
import { Vector2, Vector3, Quaternion } from 'three';
import { expect } from 'chai';
import { AlignmentNavigationToolEvent } from './AlignmentNavigationToolEvent.js';
import { expectIntersectionsCalculated, expectNewNavigationEndEvent, getLastReceivedEvent, getWorldToScreen, sendDragAndDropEvent, sendMouseClickEvent, sendMouseMoveEvent, sendMouseWheelEvent, } from './AlignmentNavigationTool-test-utils.js';
const DEFAULT_TOLERANCE = 0.05; // default tolerance for screenshot comparison
describe('AlignmentNavigationTool', () => {
    let server;
    let browser;
    let page;
    before(async () => {
        server = launchServer();
        browser = await launchBrowserRealGPU();
        page = await createPage(browser, () => { });
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim-alignment.html');
        await expectNewNavigationEndEvent(page, async () => {
            await waitForModelsToFullyRender(page);
        }, 'init test');
    });
    after(async () => {
        if (page) {
            await page.close();
        }
        await browser.close();
        server.close();
    });
    beforeEach(async () => {
        const isFirstReset = await page.evaluate(() => window.firstReset);
        if (!isFirstReset) {
            await expectNewNavigationEndEvent(page, async () => {
                await page.evaluate(async () => {
                    await window.resetTest();
                });
            }, 'reset test');
        }
        else {
            await page.evaluate(async () => {
                await window.resetTest();
            });
        }
        await page.evaluate(() => {
            window.receivedEvents = {};
        });
    });
    afterEach(async () => {
        await sendMouseMoveEvent(page, new Vector2(0, 0), false);
    });
    const getAllToolsEnabled = async (page) => {
        return await page.evaluate(() => {
            const tools = ['alignmentNavigation', 'fly', 'orbit', 'pan', 'selection', 'zoom'];
            return tools.reduce((acc, tool) => {
                acc[tool] = document.querySelector(`web3d-viewer`)?.tools[tool]?.enabled || false;
                return acc;
            }, {});
        });
    };
    const getCrosshairPosition3D = async (page) => {
        const crosshairPosition = await page.evaluate(() => {
            const crosshairPosition = window.navigationTool().alignmentMarker.points()[2];
            const toStruct = (v) => ({ x: v.x, y: v.y, z: v.z });
            return toStruct(crosshairPosition);
        });
        return new Vector3(crosshairPosition.x, crosshairPosition.y, crosshairPosition.z);
    };
    const getCrosshairPosition = async (page) => {
        const worldToScreen = await getWorldToScreen(page);
        const crosshairPosition3D = await getCrosshairPosition3D(page);
        return worldToScreen(crosshairPosition3D.clone());
    };
    const getCenterPosition3D = async (page) => {
        const centerMarkerPosition = await page.evaluate(() => {
            const centerPosition = window.navigationTool().centerMarker.position;
            const toStruct = (v) => ({ x: v.x, y: v.y, z: v.z });
            return toStruct(centerPosition);
        });
        return new Vector3(centerMarkerPosition.x, centerMarkerPosition.y, centerMarkerPosition.z);
    };
    const getCenterPosition = async (page) => {
        const worldToScreen = await getWorldToScreen(page);
        const centerMarkerPosition3D = await getCenterPosition3D(page);
        return worldToScreen(centerMarkerPosition3D.clone());
    };
    const getCurrentAlignmentDirection = async (page) => {
        const alignmentDirection = await page.evaluate(() => {
            const alignmentDirection = (document.querySelector('web3d-viewer')?.tools.alignmentNavigation)['_forwardOnAlignment'];
            const toStruct = (v) => ({ x: v.x, y: v.y, z: v.z });
            return toStruct(alignmentDirection);
        });
        return new Vector3(alignmentDirection.x, alignmentDirection.y, alignmentDirection.z);
    };
    const getCurrentAlignmentPoint = async (page) => {
        const alignmentPoint = await page.evaluate(() => {
            const alignmentPoint = (document.querySelector('web3d-viewer')?.tools.alignmentNavigation)['_currentAlignmentPoint'];
            const toStruct = (v) => ({ x: v.x, y: v.y, z: v.z });
            return toStruct(alignmentPoint);
        });
        return new Vector3(alignmentPoint.x, alignmentPoint.y, alignmentPoint.z);
    };
    const getCurrentAlignmentMarkerVectors = async (page) => {
        const { vectorX, vectorY } = await page.evaluate(() => {
            const crosshairPoints = window.navigationTool().alignmentMarker.points();
            const vectorX = crosshairPoints[1].clone().sub(crosshairPoints[0]);
            const vectorY = crosshairPoints[3].clone().sub(crosshairPoints[2]);
            const toStruct = (v) => ({ x: v.x, y: v.y, z: v.z });
            return {
                vectorX: toStruct(vectorX),
                vectorY: toStruct(vectorY),
            };
        });
        return {
            vectorX: new Vector3(vectorX.x, vectorX.y, vectorX.z),
            vectorY: new Vector3(vectorY.x, vectorY.y, vectorY.z),
        };
    };
    const getCurrentAlignmentMarkerScreenPoints = async (page) => {
        const worldToScreen = await getWorldToScreen(page);
        const points = await page.evaluate(() => {
            const toStruct = (v) => ({ x: v.x, y: v.y, z: v.z });
            return window.navigationTool().alignmentMarker.points().map(toStruct);
        });
        return points.map((p) => worldToScreen(new Vector3(p.x, p.y, p.z)));
    };
    const checkCrosshairPerpendicularToAlignment = async (page) => {
        const EPS = 1e-6;
        const { vectorX, vectorY } = await getCurrentAlignmentMarkerVectors(page);
        const crosshairDirection = vectorX.clone().cross(vectorY).normalize();
        const alignmentDirection = await getCurrentAlignmentDirection(page);
        const dotProduct = crosshairDirection.dot(alignmentDirection);
        return Math.abs(dotProduct - -1) < EPS; // should be -1 if perpendicular
    };
    const expectCrosshairCenterOnAlignment = async (page) => {
        const crosshairPosition3D = await getCrosshairPosition3D(page);
        const alignmentPoint = await getCurrentAlignmentPoint(page);
        expect(crosshairPosition3D.distanceTo(alignmentPoint)).to.be.below(0.001, 'Crosshair center should be close to the alignment point');
    };
    const startAlignmentNavigation = async (page) => {
        const { width, height } = await page.evaluate(() => {
            document.getElementById('toggleAlignmentNavigation').click();
            const viewer = document.querySelector('web3d-viewer');
            const rect = viewer.getBoundingClientRect();
            return {
                width: rect.width,
                height: rect.height,
            };
        });
        const worldToScreen = await getWorldToScreen(page);
        return {
            worldToScreen,
            screenCenter: new Vector2(width / 2, height / 2),
        };
    };
    const startAlignmentNavigationAtPosition = async (page, position) => {
        let { worldToScreen, screenCenter } = await startAlignmentNavigation(page);
        let jumpPoint = worldToScreen(position);
        await expectNewNavigationEndEvent(page, async () => {
            await sendMouseClickEvent(page, jumpPoint, true, 'left');
        }, 'alignment picking');
        return { worldToScreen: await getWorldToScreen(page), screenCenter };
    };
    const startAlignmentNavigationOnTripleRail = async (page) => {
        return startAlignmentNavigationAtPosition(page, new Vector3(0, 0, 0));
    };
    const unlockFreePanning = async (page) => {
        await page.evaluate(async () => {
            const viewer = document.querySelector('web3d-viewer');
            const tool = viewer.tools.alignmentNavigation;
            tool.verticalPanOnly = false;
        });
    };
    const lockFreePanning = async (page) => {
        await page.evaluate(async () => {
            const viewer = document.querySelector('web3d-viewer');
            const tool = viewer.tools.alignmentNavigation;
            tool.verticalPanOnly = true;
        });
    };
    const curveFunction = (i, length = 100) => {
        const radius = 20;
        const skew = 0.6;
        const ang = (i * 2 * Math.PI) / length;
        const x = (Math.cos(ang) - 1) * radius + i * Math.sin(ang * skew);
        const y = Math.sin(ang) * radius;
        return { x, y };
    };
    const generateDots = (aFunction, translation = 0) => {
        const length = 100;
        const result = Array.from({ length }, (_, i) => {
            const { x, y } = aFunction(i, length);
            if (translation) {
                const di = i - 0.001;
                const { x: x2, y: y2 } = aFunction(di, length);
                const derivative = new Vector2(x - x2, y - y2).normalize();
                const rotated = new Vector2(-derivative.y, derivative.x).multiplyScalar(translation);
                return new Vector3(x + rotated.x, y + rotated.y, 0);
            }
            else {
                return new Vector3(x, y, 0);
            }
        });
        return result;
    };
    const leftDots = generateDots(curveFunction, -1);
    const middleDots = generateDots(curveFunction, 0);
    it.skip('trimbim-alignment.html', async () => {
        await page.evaluate(() => {
            document.getElementById('singleRail').click();
            document.getElementById('tripleRail2').click();
            document.getElementById('curve').click();
            document.getElementById('road').click();
        });
        await waitForModelsToFullyRender(page, 5);
        await expectNewNavigationEndEvent(page, async () => {
            await page.evaluate(async () => {
                const viewer = document.querySelector('web3d-viewer');
                await viewer.camera.animate(new Vector3(0, 0, 200), new Quaternion(0, 0, 0, 1), 0, 0);
            });
        }, 'zoom out camera');
        await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment.png', page, DEFAULT_TOLERANCE);
    });
    context('Picking an alignment for navigation', () => {
        it('should display the picking 3d cursor', async () => {
            const { screenCenter } = await startAlignmentNavigation(page);
            await expectIntersectionsCalculated(page, async () => {
                await sendMouseMoveEvent(page, screenCenter, true); // one event to enable picking and one to update the 3d cursor
                await sendMouseMoveEvent(page, screenCenter, true);
            });
            const event = await getLastReceivedEvent(page, AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged);
            expect(event?.detail?.status).to.equal('picking', 'Alignment navigation should be in picking mode');
            const toolsEnabled = await getAllToolsEnabled(page);
            expect(toolsEnabled).to.deep.equal({
                fly: false,
                orbit: false,
                pan: false,
                zoom: false,
                selection: false,
                alignmentNavigation: true,
            }, 'Standard navigation tools should be enabled when picking');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-picking.png', page, DEFAULT_TOLERANCE);
        });
        it('should display the perpendicular alignment marker centered and look forward', async () => {
            await startAlignmentNavigationOnTripleRail(page);
            const event = await getLastReceivedEvent(page, AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged);
            expect(event?.detail?.status).to.equal('navigating', 'Alignment navigation should be in navigating mode');
            const alignmentNameChangedEvent = await getLastReceivedEvent(page, AlignmentNavigationToolEvent.AlignmentNameChanged);
            expect(alignmentNameChangedEvent?.detail?.name).to.equal('tripleRail');
            const toolsEnabled = await getAllToolsEnabled(page);
            expect(toolsEnabled).to.include({
                fly: false,
                orbit: false,
                pan: false,
                zoom: false,
                alignmentNavigation: true,
            }, 'Standard navigation tools should be disabled when navigating');
            expect(await checkCrosshairPerpendicularToAlignment(page)).to.equal(true, 'Crosshair should be perpendicular to the alignment');
            await expectCrosshairCenterOnAlignment(page);
            expect((await getCenterPosition3D(page)).distanceTo(middleDots[0])).to.be.below(0.1, 'Center position should be at origin');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-picked.png', page, DEFAULT_TOLERANCE);
        });
        context('when the alignment is composed of multiple entities/rails', () => {
            it('should select the center rail according to the entity properties', async () => {
                const { worldToScreen, screenCenter } = await startAlignmentNavigation(page);
                const firstLeftPoint = worldToScreen(leftDots[0]);
                expect(firstLeftPoint.x, 'left rail position should not be centered').not.to.be.closeTo(screenCenter.x, 3.0);
                await expectNewNavigationEndEvent(page, async () => {
                    await sendMouseClickEvent(page, firstLeftPoint, true, 'left');
                }, 'pick left rail point');
                await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-picked-left-rail.png', page, DEFAULT_TOLERANCE);
            });
        });
    });
    context('Jump to position', () => {
        it('should move the alignment marker to the closest alignment point', async () => {
            const { worldToScreen } = await startAlignmentNavigationOnTripleRail(page);
            const fifthMiddlePoint = worldToScreen(middleDots[5]);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseClickEvent(page, fifthMiddlePoint, true, 'left');
            }, 'jump to middle rail point');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-jumped.png', page, DEFAULT_TOLERANCE);
        });
        context('when the alignment is composed of multiple entities/rails', () => {
            it('should move the alignment marker to the closest center rail point', async () => {
                const { worldToScreen } = await startAlignmentNavigationOnTripleRail(page);
                const fifthLeftPoint = worldToScreen(leftDots[5]);
                await expectNewNavigationEndEvent(page, async () => {
                    await sendMouseClickEvent(page, fifthLeftPoint, true, 'left');
                }, 'jump to left rail point');
                await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-jumped-left-rail.png', page, DEFAULT_TOLERANCE);
            });
        });
    });
    context('Free panning mode', () => {
        it('should allow to move the center marker on X and Z axis in free panning with mouse and right button', async () => {
            const { screenCenter } = await startAlignmentNavigationOnTripleRail(page);
            const initialCenterPosition = await getCenterPosition(page);
            const initialCrosshairPosition = await getCrosshairPosition(page);
            await unlockFreePanning(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 120), 'right');
            }, 'panning');
            const finalCenterPosition = await getCenterPosition(page);
            const finalCrosshairPosition = await getCrosshairPosition(page);
            expect(finalCenterPosition.distanceTo(initialCenterPosition)).to.be.below(0.1, 'center position changed -');
            expect(finalCrosshairPosition.distanceTo(initialCrosshairPosition)).to.be.above(20, 'crosshair position did not change -');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-panning-X-Z.png', page, DEFAULT_TOLERANCE);
        });
        it('should allow to move the center marker on X and Z axis in free panning with keyboard', async () => {
            await startAlignmentNavigationOnTripleRail(page);
            const initialCenterPosition3D = await getCenterPosition3D(page);
            const initialCenterPosition = await getCenterPosition(page);
            const initialCrosshairPosition = await getCrosshairPosition(page);
            expect(initialCenterPosition3D.distanceTo(new Vector3(0, 0, 0))).to.be.below(0.1, 'center position should start at origin -');
            await expectNewNavigationEndEvent(page, async () => {
                await unlockFreePanning(page);
                await page.keyboard.down('ArrowDown');
                await page.keyboard.down('ArrowRight');
                await waitForTimeout(page, 50);
                await page.keyboard.up('ArrowDown');
                await waitForTimeout(page, 50);
                await page.keyboard.up('ArrowRight');
            }, 'pan with keyboard');
            const centerPosition3D = await getCenterPosition3D(page);
            await expectNewNavigationEndEvent(page, async () => {
                await page.keyboard.down('ShiftLeft');
                await page.keyboard.down('ArrowDown');
                await page.keyboard.down('ArrowRight');
                await waitForTimeout(page, 50);
                await page.keyboard.up('ArrowDown');
                await waitForTimeout(page, 50);
                await page.keyboard.up('ArrowRight');
                await page.keyboard.up('ShiftLeft');
            }, 'pan with keyboard and shift key');
            const finalCenterPosition3D = await getCenterPosition3D(page);
            const shiftKeyDisplacementScale = finalCenterPosition3D.clone().sub(centerPosition3D).divide(centerPosition3D);
            expect(shiftKeyDisplacementScale.x).to.be.greaterThan(1.5, 'displacement on X axis should be more than 1.5 times the normal displacement');
            expect(shiftKeyDisplacementScale.z).to.be.greaterThan(1.5, 'displacement on Z axis should be more than 1.5 times the normal displacement');
            const finalCenterPosition = await getCenterPosition(page);
            const finalCrosshairPosition = await getCrosshairPosition(page);
            expect(finalCenterPosition.distanceTo(initialCenterPosition)).to.be.below(0.1, 'center position changed -');
            expect(finalCrosshairPosition.distanceTo(initialCrosshairPosition)).to.be.above(20, 'crosshair position did not change -');
        });
    });
    context('Vertically locked panning mode', () => {
        it('should allow to move the center marker only on Z axis with mouse and right button', async () => {
            const { screenCenter } = await startAlignmentNavigationOnTripleRail(page);
            const initialCenterPosition = await getCenterPosition(page);
            const initialCrosshairPosition = await getCrosshairPosition(page);
            await lockFreePanning(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 120), 'right');
            }, 'panning');
            const finalCenterPosition = await getCenterPosition(page);
            const finalCrosshairPosition = await getCrosshairPosition(page);
            expect(finalCenterPosition.distanceTo(initialCenterPosition)).to.be.below(0.1, 'center position changed -');
            expect(finalCrosshairPosition.y).to.not.be.closeTo(initialCrosshairPosition.y, 20, 'crosshair y position did not change -');
            expect(finalCrosshairPosition.x).to.be.closeTo(initialCrosshairPosition.x, 0.1, 'crosshair x position changed -');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-panning-Z.png', page, DEFAULT_TOLERANCE);
        });
        it('should allow to move the center marker only on Z axis with keyboard', async () => {
            await startAlignmentNavigationOnTripleRail(page);
            const initialCenterPosition3D = await getCenterPosition3D(page);
            const initialCenterPosition = await getCenterPosition(page);
            const initialCrosshairPosition = await getCrosshairPosition(page);
            expect(initialCenterPosition3D.distanceTo(new Vector3(0, 0, 0))).to.be.below(0.1, 'center position should start at origin -');
            await expectNewNavigationEndEvent(page, async () => {
                await lockFreePanning(page);
                await page.keyboard.down('ArrowDown');
                await page.keyboard.down('ArrowRight');
                await waitForTimeout(page, 50);
                await page.keyboard.up('ArrowDown');
                await waitForTimeout(page, 100);
                await page.keyboard.up('ArrowRight');
            }, 'pan with keyboard');
            const finalCenterPosition = await getCenterPosition(page);
            const finalCrosshairPosition = await getCrosshairPosition(page);
            expect(finalCenterPosition.distanceTo(initialCenterPosition)).to.be.below(0.1, 'center position changed -');
            expect(finalCrosshairPosition.y).to.not.be.closeTo(initialCrosshairPosition.y, 5, 'crosshair y position did not change -');
            expect(finalCrosshairPosition.x).to.be.closeTo(initialCrosshairPosition.x, 0.1, 'crosshair x position changed -');
        });
    });
    context('Orbiting around center marker', () => {
        it('should allow to orbit the camera around the center marker with mouse and left button', async () => {
            const { screenCenter } = await startAlignmentNavigationOnTripleRail(page);
            await unlockFreePanning(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 150), 'right');
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 60), 'left');
            }, 'panning and orbiting');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-orbiting.png', page, DEFAULT_TOLERANCE);
        });
    });
    context('Zooming', () => {
        it('should zoom in when mouse wheel is scrolled up and Ctrl key is pressed', async () => {
            await startAlignmentNavigationOnTripleRail(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseWheelEvent(page, -3, true);
            }, 'zoom in');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-zoom-in.png', page, DEFAULT_TOLERANCE);
        });
        it('should not be able to zoom in until crosshair would not be visible', async () => {
            await startAlignmentNavigationOnTripleRail(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseWheelEvent(page, -100, true);
            }, 'zoom in max');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-zoom-in-max.png', page, DEFAULT_TOLERANCE);
        });
        it('should zoom out when mouse wheel is scrolled down and Ctrl key is pressed', async () => {
            await startAlignmentNavigationOnTripleRail(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseWheelEvent(page, 7, true);
            }, 'zoom out');
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-zoom-out.png', page, DEFAULT_TOLERANCE);
        });
    });
    context('Navigating along alignment', () => {
        it('should go forward on the alignment when mouse wheel is scrolled down', async () => {
            let { screenCenter } = await startAlignmentNavigationAtPosition(page, middleDots[20]);
            await unlockFreePanning(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 150), 'right');
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 60), 'left');
            }, 'panning and orbiting');
            const initialCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseWheelEvent(page, -10, false, screenCenter);
            }, 'navigate forward');
            const finalCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
            initialCrosshairPoints.forEach((point, index) => {
                expect(point.distanceTo(finalCrosshairPoints[index])).to.be.below(0.1, `Crosshair point ${index} should not change position after navigating along alignment`);
            });
            expect(await checkCrosshairPerpendicularToAlignment(page)).to.equal(true, 'Crosshair should be perpendicular to the alignment');
            await expectCrosshairCenterOnAlignment(page);
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-navigating-forward.png', page, DEFAULT_TOLERANCE);
        });
        it('should go backward on the alignment when mouse wheel is scrolled up', async () => {
            let { screenCenter } = await startAlignmentNavigationAtPosition(page, middleDots[20]);
            await unlockFreePanning(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 150), 'right');
                await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 60), 'left');
            }, 'panning and orbiting');
            const initialCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseWheelEvent(page, 10, false, screenCenter);
            }, 'navigate backward');
            const finalCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
            initialCrosshairPoints.forEach((point, index) => {
                expect(point.distanceTo(finalCrosshairPoints[index])).to.be.below(0.1, `Crosshair point ${index} should not change position after navigating along alignment`);
            });
            expect(await checkCrosshairPerpendicularToAlignment(page)).to.equal(true, 'Crosshair should be perpendicular to the alignment');
            await expectCrosshairCenterOnAlignment(page);
            await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-navigating-backward.png', page, DEFAULT_TOLERANCE);
        });
        context('looking backwards', () => {
            it('should go backward on the alignment when mouse wheel is scrolled up', async () => {
                let { screenCenter } = await startAlignmentNavigationAtPosition(page, middleDots[20]);
                await unlockFreePanning(page);
                await expectNewNavigationEndEvent(page, async () => {
                    await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 150), 'right');
                    await sendDragAndDropEvent(page, screenCenter, new Vector2(1000, 0), 'left');
                }, 'panning and orbiting');
                const initialCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
                await expectNewNavigationEndEvent(page, async () => {
                    await sendMouseWheelEvent(page, -100, false, screenCenter);
                }, 'navigate forward');
                const finalCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
                initialCrosshairPoints.forEach((point, index) => {
                    expect(point.distanceTo(finalCrosshairPoints[index])).to.be.below(0.1, `Crosshair point ${index} should not change position after navigating along alignment`);
                });
                expect(await checkCrosshairPerpendicularToAlignment(page)).to.equal(true, 'Crosshair should be perpendicular to the alignment');
                await expectCrosshairCenterOnAlignment(page);
                await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-navigating-forward-looking-backward.png', page, DEFAULT_TOLERANCE);
            });
            it('should go forward on the alignment when mouse wheel is scrolled down', async () => {
                let { screenCenter } = await startAlignmentNavigationAtPosition(page, middleDots[20]);
                await unlockFreePanning(page);
                await expectNewNavigationEndEvent(page, async () => {
                    await sendDragAndDropEvent(page, screenCenter, new Vector2(200, 150), 'right');
                    await sendDragAndDropEvent(page, screenCenter, new Vector2(1000, 0), 'left');
                }, 'panning and orbiting');
                const initialCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
                await expectNewNavigationEndEvent(page, async () => {
                    await sendMouseWheelEvent(page, 100, false, screenCenter);
                }, 'navigate backward');
                const finalCrosshairPoints = await getCurrentAlignmentMarkerScreenPoints(page);
                initialCrosshairPoints.forEach((point, index) => {
                    expect(point.distanceTo(finalCrosshairPoints[index])).to.be.below(0.1, `Crosshair point ${index} should not change position after navigating along alignment`);
                });
                expect(await checkCrosshairPerpendicularToAlignment(page)).to.equal(true, 'Crosshair should be perpendicular to the alignment');
                await expectCrosshairCenterOnAlignment(page);
                await compareScreenshots('packages/web3d-plugin-trimbim/test/trimbim-alignment-navigating-backward-looking-backward.png', page, DEFAULT_TOLERANCE);
            });
        });
        it('should not be able to go forward on the alignment when end is reached', async () => {
            let { screenCenter } = await startAlignmentNavigationAtPosition(page, middleDots[middleDots.length - 1]);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseWheelEvent(page, -10, false, screenCenter);
            }, 'navigate forward');
            expect(await checkCrosshairPerpendicularToAlignment(page)).to.equal(true, 'Crosshair should be perpendicular to the alignment');
            await expectCrosshairCenterOnAlignment(page);
            const alignmentPoint = await getCurrentAlignmentPoint(page);
            expect(alignmentPoint.distanceTo(middleDots[middleDots.length - 1])).to.be.below(0.1, 'Alignment point should be the alignment end point');
        });
        it('should not be able to go backwards on the alignment when beginning is reached', async () => {
            let { screenCenter } = await startAlignmentNavigationOnTripleRail(page);
            await expectNewNavigationEndEvent(page, async () => {
                await sendMouseWheelEvent(page, 10, false, screenCenter);
            }, 'navigate backward');
            expect(await checkCrosshairPerpendicularToAlignment(page)).to.equal(true, 'Crosshair should be perpendicular to the alignment');
            await expectCrosshairCenterOnAlignment(page);
            const alignmentPoint = await getCurrentAlignmentPoint(page);
            expect(alignmentPoint.distanceTo(middleDots[0])).to.be.below(0.1, 'Alignment point should be the alignment start point');
        });
        it.skip('supports navigating along a self crossing alignment', async () => { });
        context('When alignment is unloaded during navigation', () => {
            it('should stop navigation but not stop the tool', async () => {
                await startAlignmentNavigationOnTripleRail(page);
                // unload the model
                await page.evaluate(() => {
                    document.getElementById('tripleRail').click();
                });
                const event = await getLastReceivedEvent(page, AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged);
                expect(event?.detail?.status).to.equal('picking', 'Alignment navigation status should be picking');
                const alignmentNameChangedEvent = await getLastReceivedEvent(page, AlignmentNavigationToolEvent.AlignmentNameChanged);
                expect(alignmentNameChangedEvent?.detail?.name).to.equal('');
            });
            context.skip('when autopilot is on', () => {
                it('should stop autopilot', async () => { });
            });
        });
    });
});
//# sourceMappingURL=AlignmentNavigationTool.spec.js.map