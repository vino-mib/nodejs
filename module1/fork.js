const {fork} = require('child_process');

const child = fork('./child.js');

child.on('message', (msg) => {
    console.log('Parent process received:', msg);
});

child.send({message: 'from parent process'});

child.on('close', (code) => {
  console.log(`child process exited with code ${code}`);
});