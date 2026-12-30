import type { Scene } from '../engine'
import { dalsi } from './dalsi'
import { gamella } from './gamella'
import { hra } from './hra'
import { hudba } from './hudba'
import { hunt } from './hunt'
import { kontakt } from './kontakt'
import { poznamky } from './poznamky'
import { uvod } from './uvod'

export const createScenes = (secret: () => string): Record<string, Scene> => ({
  uvod: uvod(), hra: hra(), gamella: gamella(), hudba: hudba(), hunt: hunt(), poznamky: poznamky(secret), dalsi: dalsi(), kontakt: kontakt()
})
