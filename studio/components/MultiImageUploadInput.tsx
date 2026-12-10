import {UploadIcon} from '@sanity/icons/Upload'
import {Button, Stack, Text} from '@sanity/ui'
import {useRef, useState, type ChangeEvent} from 'react'
import {insert, setIfMissing, useClient, type ArrayOfObjectsInputProps} from 'sanity'

/** How many photos upload at the same time. Kept low for slow mobile data. */
const PARALLEL_UPLOADS = 3

function randomKey() {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

type Progress = {done: number; total: number; failed: number}

/**
 * The Photos list with an extra "Upload photos" button that lets you pick many photos at once
 * from the phone gallery or computer. Sanity's own upload button only takes one file at a time.
 * Each photo is added to the end of the list as soon as it finishes uploading.
 */
export function MultiImageUploadInput(props: ArrayOfObjectsInputProps) {
  const {onChange, readOnly} = props
  const client = useClient({apiVersion: '2025-01-01'})
  const fileInput = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<Progress | null>(null)

  const uploading = progress !== null && progress.done < progress.total

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []).filter((f) =>
      f.type.startsWith('image/'),
    )
    // Reset so picking the same photos again still triggers a change.
    event.currentTarget.value = ''
    if (files.length === 0) return

    let done = 0
    let failed = 0
    setProgress({done, total: files.length, failed})

    const queue = [...files]
    const worker = async () => {
      for (let file = queue.shift(); file; file = queue.shift()) {
        try {
          const asset = await client.assets.upload('image', file, {filename: file.name})
          onChange([
            setIfMissing([]),
            insert(
              [{_type: 'image', _key: randomKey(), asset: {_type: 'reference', _ref: asset._id}}],
              'after',
              [-1],
            ),
          ])
        } catch {
          failed++
        }
        done++
        setProgress({done, total: files.length, failed})
      }
    }
    await Promise.all(Array.from({length: Math.min(PARALLEL_UPLOADS, files.length)}, worker))
  }

  let status: string | null = null
  if (progress) {
    const {done, total, failed} = progress
    if (done < total) status = `Uploading photo ${done + 1} of ${total}… Please keep this page open.`
    else if (failed > 0)
      status = `${total - failed} of ${total} photos added. ${failed} failed to upload. Check your internet connection and try those again.`
    else status = `${total} ${total === 1 ? 'photo' : 'photos'} added.`
  }

  return (
    <Stack gap={3}>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />
      <Button
        icon={UploadIcon}
        text={uploading ? 'Uploading…' : 'Upload photos (choose several at once)'}
        mode="ghost"
        tone="primary"
        loading={uploading}
        disabled={readOnly || uploading}
        onClick={() => fileInput.current?.click()}
      />
      {status && (
        <Text size={1} muted>
          {status}
        </Text>
      )}
      {props.renderDefault(props)}
    </Stack>
  )
}
