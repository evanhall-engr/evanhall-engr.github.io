---
title: HAZBot
summary: Autonomous course robot · 129/135, top freshman score
thumbnail: thumb.jpg
---
## HAZBot: autonomous hazard-course robot

**My role:** mechanical design, SolidWorks modeling, wiring and assembly.

<!-- Video: replace this comment with a line containing @youtube and your link -->

![The finished robot](built.jpg "width=50% center")

## The challenge

Without an IMU, the robot had to follow a set course: turn at an obstacle, speed up through a high-temperature zone, detect a gas source, back out and reach the finish, signaling turns and status with LEDs and a buzzer.

## Omniwheel iteration

A passive rear omniwheel let the robot turn in place. My first version had one layer of eight rollers. The large gaps made the axle bounce, and the vibration sometimes loosened wires or disturbed the ultrasonic sensor.

Adding a second, offset layer cut the gap from an ideal circle **from 1.99 mm to 0.01 mm in CAD**, and it rolled much more smoothly.

:::columns
![Version 1](wheel-v1.jpg)
![1.99 mm gap](gap-v1.jpg)
+++
![Version 2 (final)](wheel-v2.jpg)
![0.01 mm gap](gap-v2.jpg)
:::

![Four PLA shells, TPU rollers on 1 mm steel pins, M3 hardware](wheel-exploded.jpg)

The rollers are TPU with a fuzzy-skin texture for grip. The thin shells are PLA with 80% infill and five walls.

@model omniwheel.glb

## Mechanical design

The flat chassis has a forked rear for the omniwheel and captive nut pockets. The motor mounts were printed as separate parts, so their layer lines resist splitting. We used M3 heat-set inserts where nuts would not fit in the tight chassis frame.

:::gallery
![Early CAD layout](early-cad.jpg)
![Chassis underside](chassis.jpg)
![Electronics layout](layout.jpg)
![Motor mount](motor-mount.jpg)
![Final assembly](render.jpg)
![Shell removed](render-open.jpg)
![Exploded view](exploded.jpg)
![Assembly & installing threaded inserts](heatsets.jpg)
:::

![Hazbot course track](hazbot-track.jpg "width=50% center")

@model hazbot.glb

## Wiring and testing

I tested every component on a breadboard first, then replaced the jumpers with 24 AWG wires cut to length, which made it more reliable, compact and serviceable. With no IMU, each turn got its own trim value, tuned on the course.

:::columns
@youtube https://youtube.com/pGYZ82OpljQ portrait
+++
@youtube https://youtube.com/UIZW53GtJSM portrait
:::

:::gallery
![First breadboard test](breadboard.jpg)
![Final wiring](wiring.jpg)
![Obstacle detection](obstacle.jpg)
![Heat zone](heat.jpg)
:::

## Reflection

In the final course assessment, our bot performed quite well. I had to pick up and re-align the robot twice when it diverged from the path too much. Thankfully, this was our only penalty and cost us a mere 6 points, resulting in a final score of 129/135, the highest in the freshman class. Our professor liked the design and asked to keep the robot for display in the engineering building.