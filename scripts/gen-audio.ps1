$files = @{
  "public/audio/rain.wav"    = "silence"
  "public/audio/cafe.wav"    = "silence"
  "public/audio/forest.wav"  = "silence"
  "public/audio/chime.wav"   = "chime"
}

$root = Split-Path -Parent $PSScriptRoot

function New-SilentWav($path) {
  $sampleRate = 22050
  $bitsPerSample = 16
  $channels = 1
  $duration = 3
  $numSamples = $sampleRate * $duration
  $byteRate = $sampleRate * $channels * $bitsPerSample / 8
  $blockAlign = $channels * $bitsPerSample / 8
  $dataSize = $numSamples * $blockAlign
  $fileSize = 36 + $dataSize

  $stream = [System.IO.MemoryStream]::new()
  $writer = [System.IO.BinaryWriter]::new($stream)

  # RIFF header
  $writer.Write([char[]]'RIFF')
  $writer.Write([int]$fileSize)
  $writer.Write([char[]]'WAVE')

  # fmt chunk
  $writer.Write([char[]]'fmt ')
  $writer.Write([int]16)
  $writer.Write([int16]1)     # PCM
  $writer.Write([int16]$channels)
  $writer.Write([int]$sampleRate)
  $writer.Write([int]$byteRate)
  $writer.Write([int16]$blockAlign)
  $writer.Write([int16]$bitsPerSample)

  # data chunk
  $writer.Write([char[]]'data')
  $writer.Write([int]$dataSize)

  # silent samples
  for ($i = 0; $i -lt $numSamples; $i++) {
    $writer.Write([int16]0)
  }

  $writer.Flush()
  [System.IO.File]::WriteAllBytes($path, $stream.ToArray())
  $writer.Close()
  $stream.Close()
}

function New-ChimeWav($path) {
  $sampleRate = 22050
  $bitsPerSample = 16
  $channels = 1
  $duration = 0.8
  $numSamples = [int]($sampleRate * $duration)
  $byteRate = $sampleRate * $channels * $bitsPerSample / 8
  $blockAlign = $channels * $bitsPerSample / 8
  $dataSize = $numSamples * $blockAlign
  $fileSize = 36 + $dataSize

  $stream = [System.IO.MemoryStream]::new()
  $writer = [System.IO.BinaryWriter]::new($stream)

  $writer.Write([char[]]'RIFF')
  $writer.Write([int]$fileSize)
  $writer.Write([char[]]'WAVE')

  $writer.Write([char[]]'fmt ')
  $writer.Write([int]16)
  $writer.Write([int16]1)
  $writer.Write([int16]$channels)
  $writer.Write([int]$sampleRate)
  $writer.Write([int]$byteRate)
  $writer.Write([int16]$blockAlign)
  $writer.Write([int16]$bitsPerSample)

  $writer.Write([char[]]'data')
  $writer.Write([int]$dataSize)

  for ($i = 0; $i -lt $numSamples; $i++) {
    $t = $i / $sampleRate
    $freq = 880.0
    $envelope = [Math]::Max(0, 1 - $t / $duration)
    $sample = [int16]([Math]::Sin(2 * [Math]::PI * $freq * $t) * 16000 * $envelope)
    $writer.Write([int16]$sample)
  }

  $writer.Flush()
  [System.IO.File]::WriteAllBytes($path, $stream.ToArray())
  $writer.Close()
  $stream.Close()
}

foreach ($relative in $files.Keys) {
  $fullPath = Join-Path $root $relative
  $dir = Split-Path -Parent $fullPath
  if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  if ($files[$relative] -eq "chime") {
    New-ChimeWav $fullPath
    Write-Host "Generated chime: $relative"
  } else {
    New-SilentWav $fullPath
    Write-Host "Generated silent audio: $relative"
  }
}
