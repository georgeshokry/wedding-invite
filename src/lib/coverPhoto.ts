import { wedding } from '../config/wedding'

export function detailPhotoStyle(src = wedding.detailPhoto.src) {
  const photo = (src || '/photos/cover-placeholder.svg').replace(/["'\\]/g, '')
  return {
    '--cover-photo': `url("${photo}")`,
  }
}
