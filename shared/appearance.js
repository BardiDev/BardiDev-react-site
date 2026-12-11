export const sitePalettes = ['copper', 'aurora', 'violet'];

export function siteAppearance(appearance) {
  return {
    palette: sitePalettes.includes(appearance?.palette) ? appearance.palette : 'copper',
    sky: appearance?.sky !== false
  };
}
