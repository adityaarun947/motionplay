# Joins the parts (in this exact order) into the single tv.html the TV loads.
# Usage (from the repo root):  powershell -ExecutionPolicy Bypass -File src\build.ps1
$ErrorActionPreference = 'Stop'

$files = @(
  '00_core.html'
  '20_music.js'
  '30_menu.js'
  '40_fruit.js'
  '41_fruitart.js'
  '42_fruitfx.js'
  '50_runner.js'
  '51_rart.js'
  '52_rdraw.js'
  '53_rsnd.js'
  '60_penguin_art.js'
  '61_penguin.js'
  '65_balloon.js'
  '65b_balloonart.js'
  '66_pose.js'
  '67_simon.js'
  '68_boxing.js'
  '68b_boxart.js'
  '69_zart.js'
  '69b_zenv.js'
  '70_zombie.js'
  '80_fit.js'
  '80b_fitart.js'
  '85_shape.js'
  '85b_shapeart.js'
  '86_versus.js'
  '87_stomp.js'
  '87b_stompart.js'
  '88_rope.js'
  '88b_ropeart.js'
  '89_pizza.js'
  '90_mole.js'
  '90b_moleart.js'
  '91_basket.js'
  '91b_helpers.js'
  '92_fruitbasket.js'
  '93_ninja.js'
  '94_gravity.js'
  '98_over.js'
  '99_main.html'
)

$out = Join-Path (Split-Path $PSScriptRoot -Parent) 'tv.html'
$ms = New-Object System.IO.MemoryStream
foreach ($f in $files) {
  $p = Join-Path $PSScriptRoot $f
  if (-not (Test-Path $p)) { throw "Missing part: $f" }
  $bytes = [System.IO.File]::ReadAllBytes($p)
  $ms.Write($bytes, 0, $bytes.Length)
}
[System.IO.File]::WriteAllBytes($out, $ms.ToArray())
Write-Host "built $out ($($ms.Length) bytes)"
