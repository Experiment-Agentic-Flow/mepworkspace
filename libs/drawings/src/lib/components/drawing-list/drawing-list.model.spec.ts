import { DrawingListModel } from "./drawing-list.model";
import { shouldCallLifecycleInitHook } from "@angular/core/src/view";

describe('DrawingListModel', () => {

    it('should create', () => {
        const subject = new DrawingListModel(<any>{});
        expect(subject).toBeTruthy();
    });

    it('should provide the latest drawing image path when there are one or more revisions', () => {
        const drawing = { revisions: [{ path: 'image-path-1' }, { path: 'image-path-2' }] }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.imagePath).toEqual('image-path-2')
    });

    it('should provide an empty drawing image path when the drawing has no revisions', () => {
        const drawing = { revisions: [] }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.imagePath).toBe('');
    });

    it('should provide the latest drawing thumbnail path when there are one or more revisions', () => {
        const drawing = { revisions: [{ thumbPath: 'thumbpath-1' }, { thumbPath: 'thumbpath-2' }] }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.thumbnailPath).toEqual('thumbpath-2')
    });

    it('should provide an empty drawing thumbnail path when the drawing has no revisions', () => {
        const drawing = { revisions: [] }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.thumbnailPath).toBe('');
    });

    it('should provide the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name' });
        
        expect(subject.name).toEqual('drawing-name')
    });

    it('should exclude the .pdf file extension on the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name.pdf' });
        
        expect(subject.name).toEqual('drawing-name')
    });    

    it('should set the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name' });
        
        subject.name = 'drawing-name-edit';
       
        expect(subject.name).toEqual('drawing-name-edit');
    });

    it('should provide the drawing scale name when a drawing has a scale', () => {
        const drawing = { scale: { name: 'drawing-scale-name' } }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.scale).toEqual(drawing.scale.name)
    });

    it('should provide a appropriate scale name when a drawing has no scale', () => {
        const drawing = { scale: undefined }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.scale).toEqual('Not set')
    });

    it('should provide the latest drawing upload date when there are one or more revisions', () => {
        const drawing = { revisions: [{ uploadedDate: '2000-01-01' }, { uploadedDate: '2000-01-02' }] }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.uploadedDate).toEqual('2000-01-02')
    });

    it('should provide an empty drawing upload date when the drawing has no revisions', () => {
        const drawing = { revisions: [] }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.uploadedDate).toBe('');
    });

    it('should provide the drawing type', () => {
        const drawing = { drawingType: 'Scaled' }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.type).toBe(drawing.drawingType);
    });

    it('should provide the drawing index', () => {
        const drawing = { };
        const subject = new DrawingListModel(<any>drawing,1);
        expect(subject.index).toEqual(1);
    });

    it('should provide the drawing converting status', () => {
        const drawing = { isConverting: true }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.isConverting).toBe(true);
    });

    describe('Property: disabled', () => {
        it('should be flagged as disabled when the drawing is converting', () => {
            const drawing = { isConverting: true }
            const subject = new DrawingListModel(<any>drawing);

            expect(subject.disabled).toBe(true);
        });
    });
});

