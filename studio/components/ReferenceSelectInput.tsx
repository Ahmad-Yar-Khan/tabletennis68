import {Select, Stack, Text} from '@sanity/ui'
import {useCallback, useEffect, useState, type ChangeEvent} from 'react'
import {set, unset, useClient, type ReferenceInputProps} from 'sanity'

type Option = {_id: string; name: string | null}

const QUERY = `*[_type in $types && !(_id in path("drafts.**"))]
  | order(coalesce(order, 9999) asc, lower(name) asc) {_id, name}`

/**
 * A plain select box for a reference field (Category, Brand).
 * Sanity's default reference input is a search box whose list often stays hidden on phones until
 * you type; a native select opens the phone's own picker and shows every option at once.
 * Only published documents are listed, because a product can't be published pointing at a draft.
 */
export function ReferenceSelectInput(props: ReferenceInputProps) {
  const {value, onChange, schemaType, readOnly, elementProps} = props
  const client = useClient({apiVersion: '2025-01-01'})
  const [options, setOptions] = useState<Option[] | null>(null)
  const [error, setError] = useState(false)

  const types = schemaType.to.map((t) => t.name)
  const typesKey = types.join(',')

  const load = useCallback(() => {
    client
      .fetch<Option[]>(QUERY, {types: typesKey.split(',')})
      .then((result) => {
        setOptions(result)
        setError(false)
      })
      .catch(() => setError(true))
  }, [client, typesKey])

  useEffect(load, [load])

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const id = event.currentTarget.value
    onChange(id ? set({_type: 'reference', _ref: id}) : unset())
  }

  const selected = value?._ref ?? ''
  const missing = selected !== '' && options !== null && !options.some((o) => o._id === selected)
  const label = schemaType.title?.toLowerCase() ?? 'option'

  return (
    <Stack gap={2}>
      <Select
        {...elementProps}
        value={selected}
        onChange={handleChange}
        // Refresh on focus, so a brand or category added in another tab shows up without reloading.
        onFocus={(event) => {
          load()
          elementProps.onFocus(event)
        }}
        disabled={readOnly || options === null}
      >
        <option value="">{options === null ? 'Loading…' : `Choose a ${label}…`}</option>
        {missing && <option value={selected}>(deleted or unpublished {label})</option>}
        {options?.map((o) => (
          <option key={o._id} value={o._id}>
            {o.name || 'Untitled'}
          </option>
        ))}
      </Select>
      {error && (
        <Text size={1} muted>
          Couldn&apos;t load the list. Check your internet connection and tap the box again.
        </Text>
      )}
      {options?.length === 0 && (
        <Text size={1} muted>
          No {label} has been published yet. Add one first, then come back to this product.
        </Text>
      )}
    </Stack>
  )
}
