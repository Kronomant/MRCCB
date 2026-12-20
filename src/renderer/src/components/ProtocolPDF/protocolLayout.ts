export const PROTOCOL_PAGE = {
  width: 841.89,
  height: 595.28,
  margin: 24,
  headerHeight: 76,
  headerGap: 12,
  bottomMargin: 32
}

export const PROTOCOL_BODY = {
  width: PROTOCOL_PAGE.width - PROTOCOL_PAGE.margin * 2,
  height:
    PROTOCOL_PAGE.height -
    PROTOCOL_PAGE.margin -
    PROTOCOL_PAGE.headerHeight -
    PROTOCOL_PAGE.headerGap -
    PROTOCOL_PAGE.bottomMargin
}

export interface ProtocolGroup<T> {
  key: string
  name: string
  records: T[]
}

// Conservative Helvetica-Bold widths, in em. Explicit line breaks keep long
// house names inside their allocated height without abbreviating their names.
const characterWidth = (character: string) => {
  const letter = character.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (/\s/.test(letter)) return 0.3
  if (/[MWmw@%&]/.test(letter)) return 1
  if (/[A-Z]/.test(letter)) return 0.8
  if (/[ijltfr.,:;!/|()\-]/.test(letter)) return 0.45
  if (/[a-z0-9]/.test(letter)) return 0.65
  return 1
}

export const wrapProtocolHeading = (text: string, width: number, fontSize: number) => {
  const lines: string[] = []
  let line = ''
  let lineWidth = 0

  for (const word of text.trim().split(/\s+/)) {
    const wordWidth = Array.from(word).reduce((sum, char) => sum + characterWidth(char), 0)
    if (line && (lineWidth + 0.3 + wordWidth) * fontSize > width) {
      lines.push(line)
      line = ''
      lineWidth = 0
    }
    if (line) {
      line += ' '
      lineWidth += 0.3
    }
    for (const character of word) {
      const nextWidth = characterWidth(character)
      if (line && (lineWidth + nextWidth) * fontSize > width) {
        lines.push(line)
        line = ''
        lineWidth = 0
      }
      line += character
      lineWidth += nextWidth
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

export const getProtocolLayout = <T>(groups: ProtocolGroup<T>[]) => {
  const maxRecords = Math.max(0, ...groups.map((group) => group.records.length))
  const chunkSizes = new Set<number>()
  // Most useful densities, plus larger samples for unusually large meetings.
  for (let size = 1; size <= Math.min(maxRecords, 40); size++) chunkSizes.add(size)
  for (let size = 48; size < maxRecords; size = Math.ceil(size * 1.5)) chunkSizes.add(size)
  if (maxRecords) chunkSizes.add(maxRecords)

  let best = {
    columns: 1,
    rows: 1,
    columnWidth: PROTOCOL_BODY.width,
    rowHeight: PROTOCOL_BODY.height,
    columnGap: 8,
    rowGap: 10,
    scale: 0,
    chunks: [] as Array<{ key: string; name: string; records: T[] }>
  }

  for (const chunkSize of chunkSizes) {
    const chunks = groups.flatMap((group) => {
      const total = Math.ceil(group.records.length / chunkSize)
      return Array.from({ length: total }, (_, index) => ({
        key: `${group.key}-${index}`,
        name: total > 1 ? `${group.name} (${index + 1}/${total})` : group.name,
        records: group.records.slice(index * chunkSize, (index + 1) * chunkSize)
      }))
    })

    for (let columns = 1; columns <= Math.min(chunks.length, 24); columns++) {
      const rows = Math.ceil(chunks.length / columns)
      const columnGap = Math.min(8, PROTOCOL_BODY.width / columns / 15)
      const rowGap = Math.min(10, PROTOCOL_BODY.height / rows / 20)
      const columnWidth = (PROTOCOL_BODY.width - columnGap * (columns - 1)) / columns
      const rowHeight = (PROTOCOL_BODY.height - rowGap * (rows - 1)) / rows
      let low = 0
      // A 150pt column leaves approximately 49mm for a handwritten signature.
      let high = Math.min(1, columnWidth / 150)

      for (let step = 0; step < 14; step++) {
        const scale = (low + high) / 2
        const fits = chunks.every((chunk) => {
          const lines = wrapProtocolHeading(chunk.name, columnWidth - 12 * scale, 9 * scale)
          const headingHeight = (lines.length * 10.8 + 14) * scale
          return headingHeight + chunk.records.length * 66 * scale <= rowHeight
        })
        if (fits) low = scale
        else high = scale
      }

      if (low > best.scale) {
        best = { columns, rows, columnWidth, rowHeight, columnGap, rowGap, scale: low, chunks }
      }
    }
  }

  return best
}
