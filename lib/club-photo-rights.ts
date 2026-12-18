// Restricted to perpetual permissions that cover *all* surfaces, including
// thumbnails and social previews, where a credit line cannot be guaranteed.
export interface PhotoPermission {
  placeId: string;
  slug: string;
  filename: string;
  sha256: string;
  sourceUrl: string;
  permissionRef: string;
  checkedAt: string;
  perpetualCommercialWebAndSocialWithoutCredit: true;
}

export function photoManifest(permissions: PhotoPermission[]): Map<string, string[]> {
  const manifest = new Map<string, string[]>();
  const seen = new Set<string>();
  const today = new Date().toISOString().slice(0, 10);
  if (!Array.isArray(permissions)) throw new Error('Expected an array of photo permissions');
  for (const entry of permissions) {
    const { placeId, filename, checkedAt, sourceUrl } = entry;
    const source = URL.canParse(sourceUrl) ? new URL(sourceUrl) : undefined;
    const checked = new Date(checkedAt);
    if (!placeId?.trim() || !entry.slug?.trim() || !/^[a-zA-Z0-9_-]+\.webp$/.test(filename)
      || !/^[a-f0-9]{64}$/.test(entry.sha256) || !entry.permissionRef?.trim()
      || entry.perpetualCommercialWebAndSocialWithoutCredit !== true
      || source?.protocol !== 'https:' || source.username || source.password
      || /(^|\.)(ggpht\.com|googleapis\.com|googleusercontent\.com)$/.test(source.hostname)
      || !Number.isFinite(checked.getTime()) || checked.toISOString().slice(0, 10) !== checkedAt || checkedAt > today
      || seen.has(filename.toLowerCase())) {
      throw new Error(`Invalid or duplicate club photo permission for ${filename}`);
    }
    seen.add(filename.toLowerCase());
    manifest.set(placeId, [...(manifest.get(placeId) ?? []), filename]);
  }
  return manifest;
}
