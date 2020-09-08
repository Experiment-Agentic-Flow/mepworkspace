import { BufferGeometry, Vector3 } from "three";
import { GridLabel } from "./GridLabel";
export class GridGeometry extends BufferGeometry {
    initLabels(metaGrid, matrix, camera, htmlElementPositioner) {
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
    addGroup(start, count, materialIndex) {
        if (this.labels) {
            if (materialIndex === 0 && start === 0)
                this.labels.forEach(l => this.htmlElementPositioner.addElement(l));
            else
                this.labels.forEach(l => this.htmlElementPositioner.removeElement(l));
        }
        super.addGroup(start, count, materialIndex);
    }
    dispose() {
        if (this.labels)
            this.labels.forEach(l => this.htmlElementPositioner.removeElement(l));
        super.dispose();
    }
}
//# sourceMappingURL=GridGeometry.js.map