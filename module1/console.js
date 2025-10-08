console.log('hello world');

// example for console.dir 
console.dir();

console.table({'test': 
    'helloworld'
})

console.time('hey');
console.timeEnd('hey');

console.log("This is the outer level");
console.group("First group");
console.log("In the first group");
console.log("In the first group");
console.group("Second group");
console.log("In the first group");
console.log("In the first group");
console.groupEnd("Second group");