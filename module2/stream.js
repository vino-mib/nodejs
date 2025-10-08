const streams = require('stream');  

const readableStream = new streams.Readable({
  read(size) {
    // Push data in sequence
    this.push('hello ');
    this.push('world');
    this.push(null); // No more data
  }
});

readableStream.pipe(process.stdout); // Output: hello world

//==============================//

async function * generate() {
    yield 'hello';
    yield 'streams';
}


const readable = streams.Readable.from(generate());

readable.on('data', (chunk) => {
    console.log(chunk);
});

/*

const { Transform } = require('stream');

const upperCaseTransform = new Transform({
  transform(chunk, encoding, callback) {
    // Convert the chunk to uppercase
    this.push(chunk.toString().toUpperCase());
    callback();
  }
});

process.stdin.pipe(upperCaseTransform).pipe(process.stdout);
*/