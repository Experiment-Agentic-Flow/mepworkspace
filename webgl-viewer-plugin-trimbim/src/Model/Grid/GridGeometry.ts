import { BufferGeometry, Vector3, Matrix4 } from "three";
import { GridLabel } from "./GridLabel";
import { IAddGrid } from "../ModelBuilderTypes";
import { CameraSubject } from "@technology/webgl-viewer/dist/esnext/Viewer/CameraSubject";
import { HtmlElementPositioner } from "@technology/webgl-viewer/dist/esnext/Viewer/HtmlElementPositioner";

export class GridGeometry extends BufferGeometry {
    private labels: GridLabel[];
    private htmlElementPositioner: HtmlElementPositioner;

    initLabels(metaGrid: IAddGrid, matrix: Matrix4, camera: CameraSubject, htmlElementPositioner: HtmlElementPositioner): void {
        this.htmlElementPositioner = htmlElementPositioner;
        this.labels = [];

        for (const l of metaGrid.gridLabels) {
            const loc = l.position;

            const start = new GridLabel(camera, new Vector3(loc[0], loc[1], loc[2]), l.text);
            start.matrix = matrix;
            this.labels.push(start);

            const end = new GridLabel(camera, new Vector3(loc[3], loc[4], loc[5]), l.text);
            end.matrix = matrix;
            this.labels.push(end);

            if (metaGrid.state.visible[0].start === 0) {
                htmlElementPositioner.addElement(start);
                htmlElementPositioner.addElement(end);
            }
        }
    }

    addGroup(start: number, count: number, materialIndex?: number): void {
        if (this.labels) {
            if (materialIndex === 0 && start === 0)
                this.labels.forEach(l => this.htmlElementPositioner.addElement(l));
            else
                this.labels.forEach(l => this.htmlElementPositioner.removeElement(l));
        }
        super.addGroup(start, count, materialIndex);
    }

    dispose(): void {
        if (this.labels)
            this.labels.forEach(l => this.htmlElementPositioner.removeElement(l));
        super.dispose();
    }
}
