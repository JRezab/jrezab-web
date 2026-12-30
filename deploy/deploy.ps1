# Nasazení na VPS z tohoto počítače: poslední commit (HEAD) se nahraje na server a přestaví se kontejner.
# Spouští se v PowerShellu odkudkoli:  .\deploy\deploy.ps1
# Potřebuje SSH alias „ovh-vps“. Necommitnuté změny se nenahrají. První nasazení popisuje deploy/README.md.
$ErrorActionPreference = 'Stop'
$hostAlias = 'ovh-vps'
$dir = '/srv/jrezab-web'
$compose = 'docker compose -p jrezab-web -f src/deploy/docker-compose.yml --env-file .env'

Push-Location (Split-Path $PSScriptRoot)
try {
  if (git status --porcelain) { Write-Warning 'Máš necommitnuté změny – nahraje se jen poslední commit.' }
  $rev = git rev-parse --short HEAD
  if ($LASTEXITCODE -ne 0) { throw 'Tady není žádný commit.' }
  $tar = Join-Path $env:TEMP 'jrezab-web.tar'
  git -c core.autocrlf=false archive --format=tar -o $tar HEAD
  if ($LASTEXITCODE -ne 0) { throw 'git archive selhal.' }
  scp -q $tar "${hostAlias}:/tmp/jrezab-web.tar"
  if ($LASTEXITCODE -ne 0) { throw 'Nahrání na server selhalo.' }
  Remove-Item $tar
} finally {
  Pop-Location
}

# Nejdřív build, teprve pak výměna kontejneru: když build selže, dál běží předchozí verze.
ssh $hostAlias "set -e; cd $dir; rm -rf src.new; mkdir src.new; tar -xf /tmp/jrezab-web.tar -C src.new; rm /tmp/jrezab-web.tar; echo $rev > src.new/REVISION; rm -rf src.old; if [ -d src ]; then mv src src.old; fi; mv src.new src; $compose build --pull; $compose up -d --wait"
if ($LASTEXITCODE -ne 0) { throw "Nasazení $rev selhalo (exit $LASTEXITCODE)." }
Write-Host "Nasazeno $rev"
