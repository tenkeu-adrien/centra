Add-Type -AssemblyName System.Drawing

function New-Icon {
    param([int]$size, [string]$outPath, [bool]$rounded)
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

    $rect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)

    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $rect,
        [System.Drawing.Color]::FromArgb(16, 185, 129),
        [System.Drawing.Color]::FromArgb(45, 212, 191),
        135
    )

    if ($rounded) {
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $r = $size * 0.22
        $d = $r * 2
        $path.AddArc(0, 0, $d, $d, 180, 90)
        $path.AddArc($size - $d, 0, $d, $d, 270, 90)
        $path.AddArc($size - $d, $size - $d, $d, $d, 0, 90)
        $path.AddArc(0, $size - $d, $d, $d, 90, 90)
        $path.CloseFigure()
        $g.FillPath($brush, $path)
    } else {
        $g.FillRectangle($brush, $rect)
    }

    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, [single]($size * 0.06))
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

    $x0 = [single]($size * 0.28); $y0 = [single]($size * 0.66)
    $x1 = [single]($size * 0.46); $y1 = [single]($size * 0.48)
    $x2 = [single]($size * 0.58); $y2 = [single]($size * 0.58)
    $x3 = [single]($size * 0.74); $y3 = [single]($size * 0.36)

    $pts = @(
        (New-Object System.Drawing.PointF($x0, $y0)),
        (New-Object System.Drawing.PointF($x1, $y1)),
        (New-Object System.Drawing.PointF($x2, $y2)),
        (New-Object System.Drawing.PointF($x3, $y3))
    )
    $g.DrawLines($pen, $pts)

    $h = [single]($size * 0.13)
    $g.DrawLine($pen, $x3, $y3, [single]($x3 - $h * 0.6), [single]($y3 + $h * 0.6))
    $g.DrawLine($pen, $x3, $y3, [single]($x3 + $h * 0.6), [single]($y3 + $h * 0.6))

    $g.Dispose()
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

$dir = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

New-Icon -size 192 -outPath (Join-Path $dir 'icon-192.png') -rounded $true
New-Icon -size 512 -outPath (Join-Path $dir 'icon-512.png') -rounded $true
New-Icon -size 512 -outPath (Join-Path $dir 'maskable-512.png') -rounded $false

Write-Host 'Icones generees dans public/icons'
