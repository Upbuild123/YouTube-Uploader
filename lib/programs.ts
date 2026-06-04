export type ProgramKey =
  | 'morning-rounds'
  | 'rwwa'
  | 'library-live'
  | 'committed-bhakti'
  | 'call-to-awaken'

export interface Program {
  key: ProgramKey
  displayName: string
  agentFile: string
  playlistUrl: string
}

export const PROGRAMS: Program[] = [
  {
    key: 'morning-rounds',
    displayName: 'Morning Rounds',
    agentFile: 'morning-rounds-uploader.md',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL43tb1D5I9UZE5Mlvg1NRGmTPtS8KTOAi',
  },
  {
    key: 'rwwa',
    displayName: 'Remembering Who We Are',
    agentFile: 'rwwa-uploader.md',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL43tb1D5I9UYq80BtCUNR2jDtbflfUJS9',
  },
  {
    key: 'library-live',
    displayName: 'Library Live',
    agentFile: 'library-live-uploader.md',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL43tb1D5I9UZMMwswTSYEYRWogIJ4x1Z4',
  },
  {
    key: 'committed-bhakti',
    displayName: 'Committed Bhakti',
    agentFile: 'committed-bhakti-uploader.md',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL43tb1D5I9UZ9keqCupQFDEil4S6NkzM_',
  },
  {
    key: 'call-to-awaken',
    displayName: 'The Call to Awaken',
    agentFile: 'call-to-awaken-uploader.md',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL43tb1D5I9UZ89zKaxt-1uzHvSEn5snP7',
  },
]

export function getProgramByKey(key: ProgramKey): Program | undefined {
  return PROGRAMS.find((p) => p.key === key)
}
