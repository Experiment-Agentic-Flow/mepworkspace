import { DrawingListViewModel } from "./drawing-list.model";

describe('DrawingListComponent', () => {

    it('should create', () => {
        let subject = new DrawingListViewModel(<any>{});
        expect(subject).toBeTruthy();
    });

    it('should provide the drawing thumbnail path when a drawing has a revision', () => {
        let drawing = { revisions: [{ thumbPath: 'thumbpath' }] }
        let subject = new DrawingListViewModel(<any>drawing);

        expect(subject.thumbnailPath).toEqual(drawing.revisions[0].thumbPath)
    });

    it('should provide an empty drawing thumbnail path when the drawing has no revisions', () => {
        let drawing = { revisions: [] }
        let subject = new DrawingListViewModel(<any>drawing);

        expect(subject.thumbnailPath).toBe('');
    });

    it('should provide the drawing scale name when a drawing has a scale', () => {
        let drawing = { scale: { name: 'drawing-name' } }
        let subject = new DrawingListViewModel(<any>drawing);

        expect(subject.name).toEqual(drawing.scale.name)
    });

    it('should provide a appropriate scale name when a drawing has no scale', () => {
        let drawing = { scale: undefined }
        let subject = new DrawingListViewModel(<any>drawing);

        expect(subject.scaleName).toEqual('No scale selected')
    });

    it('should provide the drawing upload date when a drawing has a revision', () => {
        let drawing = { revisions: [{ uploadedDate: '2020-01-01' }] }
        let subject = new DrawingListViewModel(<any>drawing);

        expect(subject.uploadedDate).toEqual(drawing.revisions[0].uploadedDate)
    });

    it('should provide an empty drawing upload date when the drawing has no revisions', () => {
        let drawing = { revisions: [] }
        let subject = new DrawingListViewModel(<any>drawing);

        expect(subject.uploadedDate).toBe('');
    });

    it('should provide the drawing type', () => {
        let drawing = { drawingType: 'Scaled' }
        let subject = new DrawingListViewModel(<any>drawing);

        expect(subject.type).toBe(drawing.drawingType);
    });
});

