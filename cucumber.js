module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['ts-node/register'],
    require: ['src/support/**/*.ts', 'src/steps/**/*.ts'],
    // parallel: 4,
    format: ['progress', 'summary', 'html:reports/cucumber-report.html'],
  },
};  
