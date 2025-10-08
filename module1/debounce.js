function debounce(func, delay) {
    let timer;
    return (...arg) => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            func(...arg);
        }, delay);
    }
}

function throttle(func, limit) {
    let inThrottle;
    return (...arg) => {
        if (!inThrottle) {
            func(...arg);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

function throttled(func, limit) {
    let lastRan;
    return (...arg) => {
        const currentTime = Date.now();
        if (!lastRan || currentTime - lastRan >= limit) {
            func(...arg);
            lastRan = currentTime;
        }
    }
}

// module.exports = {
//     debounce,
//     throttle,
//     throttled
// };

function helloworld(message) {
    console.log(`${new Date().toISOString()}: ${message}`);
}

console.log('Debounce and Throttle Example');
const throttledDebounce = debounce(helloworld, 2000);
// throttledDebounce('test');
// throttledDebounce('test1');
// throttledDebounce('test2');

const throttledHello = throttle(helloworld, 1000);
throttledHello('test1');
setTimeout(() => throttledHello('test'), 1001);
setTimeout(() => throttledHello('test'), 1002);
setTimeout(() => throttledHello('test'), 1002);
throttledHello('test2');
throttledHello('test3');
throttledHello('test4');
//const throttledHello2 = throttled(helloworld, 2000);