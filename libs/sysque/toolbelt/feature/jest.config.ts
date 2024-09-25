import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('sysque/toolbelt/feature', {
    coverageThreshold: {
        global : {
            functions : 91,
            statements : 94,
            branches : 80,
            lines : 94,
        },
    },
});