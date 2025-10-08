const buffer = Buffer.alloc(1);

buffer[0] = 255;

const buffer1 = Buffer.from([1, 2, 3, 4, 5]);

const buffer2 = Buffer.from('Hello, World!', 'utf-8');

console.log(buffer1, buffer2);

console.log(buffer2.toString('utf-8'));
console.log('Buffer byte length:', buffer);