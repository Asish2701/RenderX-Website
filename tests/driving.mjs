import assert from 'node:assert/strict';
import {car, drive,carFits,resetCar,blocked,exitPosition,overlapsCar,walk,half} from '../src/lib/garden.ts';

const fits=()=>carFits(car.x,car.z,car.yaw);
function run(frames,throttle,turn=0,brake=false,boost=false){
  for(let i=0;i<frames;i++){
    drive(1/60,throttle,turn,brake,boost);
    assert(fits(),'car must stay on solid open ground');
  }
}
assert(fits());
const start={...car};
run(90,1);
assert(car.speed>8 && car.z>start.z+4);
assert(!blocked(start.x,start.z));
assert(blocked(car.x,car.z));
run(24,1,1);
assert(car.yaw>start.yaw);
run(50,0,0,true);
assert.equal(car.speed,0);
run(30,-1);
assert(car.speed<0);
const exit=exitPosition();
assert(exit && !blocked(exit.x,exit.z) && !overlapsCar(exit.x,exit.z));
const walker={...exit};
walk(walker,car.x-exit.x,car.z-exit.z);
assert(!overlapsCar(walker.x,walker.z));
for(const [x,z,bound] of [[-86,3,-8],[-38,-16,-24],[0,-75,-90],[0,-half+10,-half]]){
  resetCar();
  Object.assign(car,{x,z,yaw:Math.PI});
  run(360,1,0,false,true);
  assert(car.z>bound && car.z<z-1);
  assert.equal(car.speed,0);
  run(60,-1);
  assert(car.speed<0);
}
resetCar();
console.log('Driving tests passed');
