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

  /*
   * Keep the Publish bar pinned to the bottom of the screen on phones.
   * On narrow screens Sanity "collapses" the panes: the whole pane list scrolls instead of the
   * form, and the footer is only sticky inside a one-screen-tall box, so it scrolls away with it.
   * Here we fix the footer to the viewport and add a spacer after the form so the last field
   * can still be scrolled above the bar. Desktop (not collapsed) is unaffected.
   */
  [data-ui='PaneLayout'][data-collapsed] [data-testid='pane-footer']:not([hidden]) {
    position: fixed !important;
    left: 0;
    right: 0;
    bottom: 0;
    box-shadow: 0 -1px 0 var(--card-border-color, rgba(0, 0, 0, 0.12));
  }

  [data-ui='PaneLayout'][data-collapsed] [data-testid='document-panel-scroller']::after {
    content: '';
    display: block;
    height: calc(6rem + env(safe-area-inset-bottom));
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
