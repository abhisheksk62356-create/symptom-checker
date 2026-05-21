$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$port = if ($env:PORT) { [int]$env:PORT } else { 5000 }

function Get-ContentType($path) {
    switch ([System.IO.Path]::GetExtension($path).ToLowerInvariant()) {
        ".html" { "text/html; charset=utf-8" }
        ".css" { "text/css; charset=utf-8" }
        ".js" { "application/javascript; charset=utf-8" }
        ".json" { "application/json; charset=utf-8" }
        ".png" { "image/png" }
        ".jpg" { "image/jpeg" }
        ".jpeg" { "image/jpeg" }
        ".svg" { "image/svg+xml" }
        ".ico" { "image/x-icon" }
        default { "application/octet-stream" }
    }
}

function Get-LocalMatches($symptoms) {
    $text = $symptoms.ToLowerInvariant()
    $rules = @(
        @{ name = "Common Cold"; keywords = @("cough", "sore throat", "runny nose", "sneezing", "fatigue"); why = "Cold-like symptoms often include cough, sore throat, runny nose, and tiredness."; advice = "Rest, drink fluids, and consider seeing a doctor if symptoms worsen or last several days." },
        @{ name = "Flu"; keywords = @("fever", "body aches", "headache", "fatigue", "chills"); why = "Fever, body aches, headache, and fatigue can occur with flu-like illness."; advice = "Rest, hydrate, and contact a clinician promptly if symptoms are severe or you are high-risk." },
        @{ name = "Migraine or Tension Headache"; keywords = @("headache", "dizziness", "nausea", "light sensitivity"); why = "Headache with dizziness or nausea can happen with migraine or tension-type headaches."; advice = "Rest in a quiet place and seek urgent care for sudden, severe, or unusual headache." },
        @{ name = "Stomach Upset"; keywords = @("nausea", "vomiting", "stomach", "diarrhea"); why = "Nausea, vomiting, stomach discomfort, or diarrhea can point to digestive irritation or infection."; advice = "Sip fluids and seek medical care if dehydration, severe pain, or persistent symptoms occur." },
        @{ name = "Urgent Symptom: Chest Pain"; keywords = @("chest pain", "shortness of breath", "pressure"); why = "Chest pain or breathing trouble can sometimes signal an urgent medical problem."; advice = "Seek urgent medical care now, especially with shortness of breath, sweating, or pain spreading to arm or jaw." }
    )

    $matches = foreach ($rule in $rules) {
        $score = 0
        foreach ($keyword in $rule.keywords) {
            if ($text.Contains($keyword)) { $score++ }
        }
        if ($score -gt 0) { [pscustomobject]@{ score = $score; rule = $rule } }
    }

    $illnesses = $matches | Sort-Object score -Descending | Select-Object -First 3 | ForEach-Object {
        [pscustomobject]@{
            name = $_.rule.name
            match = if ($_.score -ge 3) { "High" } elseif ($_.score -eq 2) { "Medium" } else { "Low" }
            why = $_.rule.why
            advice = $_.rule.advice
        }
    }

    if ($illnesses) { return @($illnesses) }
    @([pscustomobject]@{
        name = "General Symptom Review"
        match = "Low"
        why = "The symptoms are not specific enough to match the common patterns in this checker."
        advice = "Track your symptoms and speak with a qualified doctor for personal medical advice."
    })
}

function Get-LocalReply($message) {
    $text = $message.ToLowerInvariant()
    if ($text.Contains("chest pain") -or $text.Contains("shortness of breath") -or $text.Contains("can't breathe")) {
        return "Chest pain or trouble breathing can be urgent. Please seek emergency medical care now, especially if the pain is severe, spreading, or comes with sweating, dizziness, nausea, or breathlessness."
    }
    if ($text.Contains("fever")) {
        return "Fever can happen with many infections. Rest, drink fluids, and track your temperature. Please contact a doctor if the fever is high, lasts more than a few days, or comes with severe symptoms."
    }
    if ($text.Contains("headache")) {
        return "Headaches can come from stress, dehydration, migraine, infection, or other causes. Rest, hydrate, and seek urgent care for a sudden severe headache, weakness, confusion, stiff neck, or vision changes."
    }
    "I can help explain symptoms in general terms. Tell me the patient's age, main symptoms, how long they have been happening, and any severe signs. This is not a diagnosis, so a qualified doctor should confirm any medical concern."
}

function New-ResponseBytes($statusCode, $statusText, $contentType, [byte[]]$body) {
    $headers = "HTTP/1.1 $statusCode $statusText`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nConnection: close`r`nAccess-Control-Allow-Origin: *`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headers)
    $response = [byte[]]::new($headerBytes.Length + $body.Length)
    [Array]::Copy($headerBytes, 0, $response, 0, $headerBytes.Length)
    [Array]::Copy($body, 0, $response, $headerBytes.Length, $body.Length)
    $response
}

function New-JsonResponse($statusCode, $statusText, $value) {
    $json = $value | ConvertTo-Json -Depth 8
    New-ResponseBytes $statusCode $statusText "application/json; charset=utf-8" ([System.Text.Encoding]::UTF8.GetBytes($json))
}

$server = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Parse("127.0.0.1"), $port)
$server.Start()
Write-Host "App running on http://localhost:$port"
Write-Host "Press Ctrl+C to stop."

function Read-HttpRequest($stream) {
    $buffer = [byte[]]::new(8192)
    $data = [byte[]]::new(0)
    $headerEnd = -1

    while ($headerEnd -lt 0) {
        $count = $stream.Read($buffer, 0, $buffer.Length)
        if ($count -le 0) { break }
        $oldLength = $data.Length
        [Array]::Resize([ref]$data, $oldLength + $count)
        [Array]::Copy($buffer, 0, $data, $oldLength, $count)
        $text = [System.Text.Encoding]::UTF8.GetString($data)
        $headerEnd = $text.IndexOf("`r`n`r`n", [System.StringComparison]::Ordinal)
    }

    if ($headerEnd -lt 0) { return $null }

    $headerBytesLength = [System.Text.Encoding]::UTF8.GetByteCount(([System.Text.Encoding]::UTF8.GetString($data)).Substring(0, $headerEnd + 4))
    $headerText = [System.Text.Encoding]::UTF8.GetString($data, 0, $headerBytesLength)
    $contentLength = 0
    foreach ($line in ($headerText -split "`r`n")) {
        if ($line -match "^Content-Length:\s*(\d+)") {
            $contentLength = [int]$matches[1]
        }
    }

    while (($data.Length - $headerBytesLength) -lt $contentLength) {
        $count = $stream.Read($buffer, 0, $buffer.Length)
        if ($count -le 0) { break }
        $oldLength = $data.Length
        [Array]::Resize([ref]$data, $oldLength + $count)
        [Array]::Copy($buffer, 0, $data, $oldLength, $count)
    }

    $bodyLength = [Math]::Max(0, [Math]::Min($contentLength, $data.Length - $headerBytesLength))
    $bodyText = if ($bodyLength -gt 0) {
        [System.Text.Encoding]::UTF8.GetString($data, $headerBytesLength, $bodyLength)
    } else {
        ""
    }

    [pscustomobject]@{
        Headers = $headerText
        Body = $bodyText
    }
}

try {
    while ($true) {
        $client = $server.AcceptTcpClient()
        try {
            $stream = $client.GetStream()
            $rawRequest = Read-HttpRequest $stream
            if ($null -eq $rawRequest) { continue }

            $headerLines = $rawRequest.Headers -split "`r`n"
            $requestLine = $headerLines[0] -split " "
            $method = $requestLine[0]
            $url = $requestLine[1]
            $bodyText = $rawRequest.Body

            if ($method -eq "OPTIONS") {
                $bytes = New-ResponseBytes 204 "No Content" "text/plain" ([byte[]]::new(0))
            } elseif ($method -eq "POST" -and $url -eq "/check-symptoms") {
                $body = $bodyText | ConvertFrom-Json
                $symptoms = [string]$body.symptoms
                if ([string]::IsNullOrWhiteSpace($symptoms)) {
                    $bytes = New-JsonResponse 400 "Bad Request" @{ error = "Symptoms are required" }
                } else {
                    $bytes = New-JsonResponse 200 "OK" @{
                        warning = "Running PowerShell fallback server because Node/Python are unavailable."
                        illnesses = @(Get-LocalMatches $symptoms)
                    }
                }
            } elseif ($method -eq "POST" -and $url -eq "/ai-chat") {
                $body = $bodyText | ConvertFrom-Json
                $message = [string]$body.message
                if ([string]::IsNullOrWhiteSpace($message)) {
                    $bytes = New-JsonResponse 400 "Bad Request" @{ error = "Message is required" }
                } else {
                    $bytes = New-JsonResponse 200 "OK" @{
                        warning = "Running PowerShell fallback server because Node/Python are unavailable."
                        reply = Get-LocalReply $message
                    }
                }
            } else {
                $pathPart = ($url -split "\?")[0].TrimStart("/")
                $relative = [System.Uri]::UnescapeDataString($pathPart)
                if ([string]::IsNullOrWhiteSpace($relative)) { $relative = "index.html" }

                $path = [System.IO.Path]::GetFullPath((Join-Path $root $relative))
                if (-not $path.StartsWith($root.Path, [System.StringComparison]::OrdinalIgnoreCase)) {
                    $bytes = New-JsonResponse 403 "Forbidden" @{ error = "Forbidden" }
                } elseif ([System.IO.File]::Exists($path)) {
                    $fileBytes = [System.IO.File]::ReadAllBytes($path)
                    $bytes = New-ResponseBytes 200 "OK" (Get-ContentType $path) $fileBytes
                } else {
                    $bytes = New-JsonResponse 404 "Not Found" @{ error = "Not found" }
                }
            }

            $stream.Write($bytes, 0, $bytes.Length)
        } catch {
            $bytes = New-JsonResponse 500 "Internal Server Error" @{ error = $_.Exception.Message }
            $stream.Write($bytes, 0, $bytes.Length)
        } finally {
            $client.Close()
        }
    }
} finally {
    $server.Stop()
}
