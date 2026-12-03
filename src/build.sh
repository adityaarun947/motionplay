#!/bin/bash
# Joins the parts (in this exact order) into the single tv.html the TV loads.
# Usage: bash src/build.sh      (from the repo root)
cd "$(dirname "$0")" && cat \
  00_core.html \
  20_music.js \
  30_menu.js \
  40_fruit.js \
  41_fruitart.js \
  42_fruitfx.js \
  50_runner.js \
  51_rart.js \
  52_rdraw.js \
  53_rsnd.js \
  60_penguin_art.js \
  61_penguin.js \
  65_balloon.js \
  65b_balloonart.js \
  66_pose.js \
  67_simon.js \
  68_boxing.js \
  68b_boxart.js \
  69_zart.js \
  69b_zenv.js \
  70_zombie.js \
  80_fit.js \
  80b_fitart.js \
  85_shape.js \
  85b_shapeart.js \
  86_versus.js \
  87_stomp.js \
  87b_stompart.js \
  88_rope.js \
  88b_ropeart.js \
  89_pizza.js \
  90_mole.js \
  90b_moleart.js \
  91_basket.js \
  91b_helpers.js \
  92_fruitbasket.js \
  93_ninja.js \
  94_gravity.js \
  98_over.js \
  99_main.html > ../tv.html && echo "built ../tv.html ($(wc -c < ../tv.html) bytes)"
