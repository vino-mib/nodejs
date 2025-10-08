const { EventEmitter } = require("events");

const {} = require("fs");

const eventEmitter = new EventEmitter();

eventEmitter.on("event1", (message) => {
  console.log(" message ", message);
});

eventEmitter.on("event1", (message) => {
  console.log(" message ", message);
});

eventEmitter.once("event1", (data) => {
  console.log(data, "- ONCE");
});

eventEmitter.prependListener("event1", (data) =>
  console.log(data, "- PREPENDLISTENER")
);

console.log(eventEmitter.eventNames());
eventEmitter.emit("event1", "hello world");
eventEmitter.emit("event1", "test");
eventEmitter.removeAllListeners();
console.log(eventEmitter.eventNames());
