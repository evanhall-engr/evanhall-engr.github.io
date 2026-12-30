---
title: Desktop metal 3D printer
summary: Electrochemical metal printer, built from scratch
thumbnail: thumb.jpg
---
# Desktop metal 3D printer

A proof of concept metal printer that prints copper with electricity instead of high-power lasers, at room temperature. I built it from scratch over about eight months of my gap year, teaching myself the mechanics, electronics and software. Nicknamed nasir-mk-I after the infamous Sumerian copper merchant Ea-nāṣir.

![The mirror-finished build plate reflecting the printhead](hero.jpg "width=70% center")

## Where the idea came from

I had always been annoyed that consumer 3D printing was almost entirely limited to plastics. I had already made copper-plated and electroformed prints using homemade graphite paint and electrolyte baths, and during my gap year I was introduced to SLA printing. Overnight, the two clicked together in my head, and I woke up with the idea of using anode pixels to deposit metal selectively.

Every kind of 3D printing seemed to come down to controlling exactly where material goes. So I didn't set out to build a perfect copper printer. I set out to prove that copper could be deposited selectively.

I started with a single pixel, moving it around a copper plate like a 3D pen. Then I decided to build an array, knowing it would teach me a lot about embedded systems, integrated circuits and micro-scale engineering.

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

The test object was a 16-layer spiral tower, with one pixel switched off each layer. It grew pillars of different heights, with rough dendritic tips and a thin film between them. They resemble 3d gaussian-like bell shapes, centered at each printhead pixel. 

:::columns
![The build plate after printing](plate.jpg)
+++
![Copper pillars under a microscope](pillars.jpg)
:::

## What I’d change

Most of the components of the printer worked fine. The printhead was the most difficult manufacturing challenge by far, and its crude proof-of-concept wasn't able to produce the part to any useful level of resemblance. The path forward is clear: the pixels need to be closer together, and having them smaller would allow for detailed prints. I consider trying a finer, hexagonally packed array, held together with a tiny microSLA print, or a bundle of pre-enameled wire. This would hopefully allow these sparse bell-shaped peaks to converge together and form a flatter surface, which would be the first step to actually developing the machine to be able to print solid, connected layers. The seal between the printhead and build plate also needs to be improved; the lack of which was likely responsible for the thin film at the bottom of the print plate which 'stole' a lot of the copper from the peaks.
