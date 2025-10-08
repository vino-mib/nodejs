const childProcess = require('child_process');

childProcess.exec('node -v', (error, stdout, stderr) => {
  if (error) {
    console.error(`Error executing command: ${error.message}`);
    return;
  } if (stderr) {
    console.error(`Error output: ${stderr}`);
    return;
  }
  console.log(`Node version: ${stdout}`);
});

childProcess.execFile('npm', ['--version'], (error, stdout, stderr) => {
   if (error) {
    console.error(`Error executing command: ${error.message}`);
    return;
  } if (stderr) {
    console.error(`Error output: ${stderr}`);
    return;
  }
  console.log(`npm version: ${stdout}`);
});

const spawnProcess = (command, args) => {
  const process = childProcess.spawn(command, args);
  let fullData = '';
  let dataChunks = 0;

  process.stderr.on('data', (data) => {
    console.log(`stderr: ${data}`);
  });

  process.stdout.on('data', (data) => {
    fullData += data;
    dataChunks += 1;
    console.log(`stdout: ${data}`);
  });

  // end of data stream, there we can output the data
  process.stdout.on('end', () => {
    console.log(`end: ${fullData}`);
    console.log(`chunks: ${dataChunks}`);
  });

  // event when process is finished
  // there we can get to know with what code it was ended (0 - success, 1 - error)
  process.on('close', (code) => {
    console.log(`child process exited with code ${code}`);
  });
}

//spawnProcess('node', ['-v']);
spawnProcess('curl', ['https://en.wikipedia.org/wiki/List_of_2022_albums']);