const { existsSync } = require('node:fs');
const { spawn } = require('node:child_process');
const path = require('node:path');

const reportPath = path.resolve(__dirname, '..', 'extent-report', 'index.html');

if (!existsSync(reportPath)) {
  console.error('Extent report not found. Run the tests first.');
  process.exitCode = 1;
} else {
  const command = process.platform === 'darwin'
    ? 'open'
    : process.platform === 'win32'
      ? 'cmd'
      : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', reportPath] : [reportPath];
  const opener = spawn(command, args, { detached: true, stdio: 'ignore' });

  opener.on('error', (error) => {
    console.error(`Unable to open the Extent report: ${error.message}`);
    process.exitCode = 1;
  });
  opener.unref();
}
