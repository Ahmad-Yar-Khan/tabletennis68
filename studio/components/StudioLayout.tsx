import {createGlobalStyle} from 'styled-components'
import type {LayoutProps} from 'sanity'

/**
 * Fixes the Publish bar drifting under the address bar on phones.
 * Sanity sizes the Studio to the full viewport, which on mobile browsers includes the area behind
 * the address bar, so the page itself scrolls and the bottom bar moves when the address bar hides.
 * `100dvh` follows the visible screen, and locking page scroll keeps scrolling inside the panes,
 * so the address bar stays put and the Publish bar stays at the bottom.
 */
const MobileViewportFix = createGlobalStyle`
  html,
  body,
  #sanity {
    height: 100%;
    height: 100dvh;
  }

  html,
  body {
    overflow: hidden;
    overscroll-behavior: none;
  }
`

export function StudioLayout(props: LayoutProps) {
  return (
    <>
      <MobileViewportFix />
      {props.renderDefault(props)}
    </>
  )
}
