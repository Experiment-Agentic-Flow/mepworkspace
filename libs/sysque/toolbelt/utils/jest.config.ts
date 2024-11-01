import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('sysque/toolbelt/utils', {
    coverageThreshold: {
        global : {
            functions : 91,
            statements : 92,
            branches : 81,
            lines : 92,
        },
    },
});