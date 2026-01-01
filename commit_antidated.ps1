param (
    [string]$Message,
    [string]$Date  # Format: "yyyy-MM-dd HH:mm:ss"
)

$env:GIT_AUTHOR_DATE = $Date
$env:GIT_COMMITTER_DATE = $Date

git add .
git commit -m "$Message" --date "$Date"

Write-Host "Committed: $Message at $Date"
