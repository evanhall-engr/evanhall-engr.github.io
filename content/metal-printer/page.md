---
title: Desktop metal 3D printer
summary: Machine built from scratch capable of printing copper structures using electrochemistry
thumbnail: thumb.jpg
---
# Desktop metal 3D printer

A proof of concept that prints copper with electricity instead of high-power lasers, at room temperature. I built it from scratch over about eight months of my gap year, teaching myself the mechanics, electronics and software. Nicknamed nasir-mk-I.

![The mirror-finished build plate reflecting the printhead](hero.jpg "width=70% center")

## How it works

A grid of copper wires acts as switchable pixels in an acid-free copper sulfate solution. Switching a pixel on moves copper onto the plate above it, and the plate lifts as the part grows.

## What I built

- **Motion:** a Z axis on 2020 extrusion with a NEMA17 motor, leadscrew and linear rail, moving in 10 µm steps.
- **Sensing:** two load cells find the zero height by touch and check that the plate is level.
- **Printhead:** a 5×5 array of 0.511 mm square copper wires in epoxy, 16 of them usable.
- **Electronics:** an Arduino Pro Micro, stepper driver, shift registers and current sensor on hand-soldered boards.

:::gallery
![Printhead under a microscope](printhead.jpg)
![Printhead in the tank](tank.jpg)
![Boards and control box](boards.jpg)
![Stress simulation of the carriage mount](fea.jpg)
:::

## Build plate hot-swap clamp mechanism
@youtube https://youtu.be/pAH3mhBHFf8

## Z-axis demo, CAD and real life:
:::columns
@youtube https://youtube.com/shorts/MLZlj7jDEjo
+++
@youtube https://youtube.com/shorts/Cb7gjyzPQKE
:::

## 3D model

Drag to rotate, scroll to zoom, slide to explode.

@model nasirmk1.glb

## Software

The firmware steps through layer maps, and a live dashboard shows active pixels, current, forces and estimated copper mass.

![Print dashboard](dashboard.jpg)

## Results

The test object was a 16-layer spiral tower, with one pixel switched off each layer. It grew pillars of different heights, with rough branching tips and a thin film between them.

:::columns
![The build plate after printing](plate.jpg)
+++
![Copper pillars under a microscope](pillars.jpg)
:::

## What I’d change

The printhead comes first: a finer, hexagonally packed array, made with microSLA or bundled enameled wire.
