import {defineField} from 'sanity'

type ImageFieldOptions = {
  name: string
  title: string
  description: string
  required?: boolean
}

/** The alt text field every image carries. */
export const altField = defineField({
  name: 'alt',
  title: 'Describe this photo',
  type: 'string',
  description:
    'Optional. A short description for blind visitors and Google, e.g. "Butterfly Viscaria blade, front view". If left empty, the product or brand name is used.',
  validation: (rule) =>
    rule
      .required()
      .warning('Tip: a few words describing the photo help blind visitors and Google. You can still publish without it.'),
})

/** An image field with hotspot (choose the focus point) and an optional alt text (warns if empty). */
export function imageWithAlt({name, title, description, required = false}: ImageFieldOptions) {
  return defineField({
    name,
    title,
    type: 'image',
    description,
    options: {hotspot: true},
    fields: [altField],
    validation: required
      ? (rule) => rule.required().error(`Please add the ${title.toLowerCase()}.`)
      : undefined,
  })
}
