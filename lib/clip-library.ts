const commons = 'https://commons.wikimedia.org/wiki/File:';
export const clips = [
  { id: 'fern', title: 'Fern unfurls', action: 'reveal', tags: 'plant nature leaf timelapse transformation before after opening', source: commons + 'Pleopeltis_polypodioides_water_absorption_timelapse.webm', creator: 'Sofie Gold', seconds: 10.884, bytes: 2709004, cut: 10 },
  { id: 'aurora', title: 'Aurora over Salzdahlum', action: 'motion', tags: 'sky lights night landscape timelapse opening', source: commons + 'Aurora_borealis_near_Salzdahlum_2024-10-12_timelapse_2.webm', seconds: 1.5, bytes: 108216, cut: 1 },
].map(clip => ({ ...clip, width: 720, height: 1280, license: 'CC0 1.0', crop: `/clips/${clip.id}.mp4`, original: `/clips/${clip.id}-original.mp4`, poster: `/clips/${clip.id}.jpg` }));

export function findClips(query: string, action: string) {
  const phrase = query.toLowerCase().trim().replace(/\s+/g, ' ');
  const terms = phrase.split(' ').filter(Boolean);
  const ranked = clips.filter(clip => action === 'all' || clip.action === action).map(clip => {
    const title = clip.title.toLowerCase();
    const fields = `${title} ${clip.action} ${clip.tags} ${clip.creator ?? ''}`.toLowerCase();
    const score = !phrase ? 1 : title === phrase ? 4 : title.includes(phrase) || clip.action === phrase ? 3 : terms.every(term => fields.includes(term)) ? 2 : terms.some(term => fields.includes(term)) ? 0 : -1;
    return {clip, score};
  }).sort((a, b) => b.score - a.score);
  return { matches: ranked.filter(item => item.score > 0).map(item => item.clip), related: ranked.filter(item => item.score === 0).map(item => item.clip) };
}
