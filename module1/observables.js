console.log('start');
const obs1 = new Observable(observer => {
  console.log(1);
  observer.next(2);
});
obs1.subscribe(res => console.log(res));
console.log('finish');