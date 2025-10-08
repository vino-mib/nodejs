const error = new Error("Api is down");

function square(num, callback) {
  if (typeof callback !== 'function') {
    callback(new TypeError(`Callback must be a function. Got: ${typeof callback}`));
    return;
  }

  // simulate async operation
  setTimeout(() => {
    if (typeof num !== 'number') {
      // if an error occurs, it is passed as the first argument to the callback
      callback(new TypeError(`Expected number but got: ${typeof num}`));
      return;
    }

    const result = num * num;
    // callback is invoked after the operation completes with the result
    callback(null, result);
  }, 100);
}

// want square function results the value

square(8, function (err, result) {
  if (err) {
    console.error(err.message);
    return;
  }
  
  console.log({ result }); // This will now show the actual result
});


function squarePromise(num) {
  return new Promise((resolve, reject) => {
    if (typeof num !== 'number') {
      reject(new TypeError(`Expected number but got: ${typeof num}`));
      return;
    }
    const result = num * num;
    resolve(result);
  });
}

const result = squarePromise(8)
  .then((res) => {
    console.log({ res }); // This will now show the actual result
  })
  .catch((err) => {
    console.error(err.message);
  });

process.on('unhandledRejection', (reason, promise) => {
  // handle the error
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const { clear } = require('console');
/* Event Emitter Error Handling */

const counterEmitter = require('events');

const counter = () => {
  let count = 0;
  const emitter = new counterEmitter();

  const interval = setInterval(() => {
    count++;
    emitter.emit('count', count);
    if (count > 5) {
      emitter.emit('error', new Error('Count is greater than 5'));
    }

    if(count > 10) {
      count = 0; // reset count to avoid continuous error emission
      clearInterval(interval); // stop the interval after reaching a certain count
    }
  }, 1000);

  return emitter;
};

const counterInstance = counter();
counterInstance.on('count', (count) => {
  console.log('Count event received with count:', count);
});


counterInstance.on('error', (err) => {
  console.error('Error event received:', err.message);
});